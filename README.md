# Web Factory

Mô tả trang web bạn muốn, AI ghép các khối code có sẵn thành một trang web hoàn chỉnh, gồm cả giao diện lẫn backend.

**Mục tiêu:** giảm tối đa chi phí token khi làm một ứng dụng mới, và giữ chi phí triển khai trên Cloudflare ở mức thấp nhất.

> **Trạng thái:** đã xong giai đoạn 1. Một agent tạo được trang chạy thật từ mô tả, với thư viện 16 khối, và [tốn ít output hơn khoảng 9 lần](#chi-phí-đo-được) so với để AI viết dự án React đầy đủ. Phần nhiều agent bên dưới là bản đề xuất và có thể thay đổi.

## Vì sao tốn ít token hơn

Các công cụ vibe code thường để AI viết lại từ đầu những thứ đã được viết rất nhiều lần: form đăng nhập, bảng dữ liệu, API CRUD. Với Web Factory, AI không viết lại những phần đó. Nó chọn khối và mô tả cách nối chúng trong một file JSON ngắn gọi là **blueprint**.

| Việc | AI sinh code | Web Factory |
|---|---|---|
| Tạo trang mới | Viết toàn bộ code FE và BE | Viết một blueprint |
| Sửa trang | Đọc và viết lại code | Sửa vài dòng blueprint |
| Hiểu những gì có sẵn | Đọc mã nguồn | Đọc mô tả ngắn của từng khối |
| Cần tính năng chưa có | Viết lại ở mỗi dự án | Viết một lần, lưu vào thư viện để dùng lại |

## Cách hoạt động

```mermaid
flowchart TD
    U[Người dùng mô tả] --> A[Agent kiến trúc]
    A -->|bản thiết kế chung| FE[Agent cha FE]
    A -->|bản thiết kế chung| BE[Agent cha BE]
    FE -->|wireframe từng vùng| SF[Các subagent FE]
    BE -->|thiết kế từng nghiệp vụ| SB[Các subagent BE]
    L[(Thư viện khối trong DB)] <-->|MCP| SF
    L <-->|MCP| SB
    SF -->|phần blueprint| V[Kiểm tra tự động]
    SB -->|phần blueprint| V
    V -->|hợp lệ| R[Runtime]
    L -->|code của khối| R
    R --> P[Trang web + luồng dữ liệu BE]
    P -->|người dùng xuất| X[Mã nguồn TypeScript hoàn chỉnh]
```

1. Người dùng mô tả trang web bằng ngôn ngữ tự nhiên.
2. Agent kiến trúc chốt bản thiết kế chung: các trang, [phong cách](#phong-cách) và hợp đồng API.
3. Agent cha FE và BE chia phần của mình thành các khối trống. Người dùng thấy wireframe, kéo thả để sửa, và **chỉ khi họ đồng ý thì hệ thống mới ghép khối**.
4. Các subagent chạy song song, tìm khối phù hợp qua MCP và hoàn thiện phần được giao.
5. Hệ thống kiểm tra kết quả bằng code thông thường, không tốn token. Nếu có lỗi, chỉ subagent phụ trách phần đó phải sửa.
6. Runtime tải code của các khối từ thư viện và thay từng wireframe bằng khối hoàn chỉnh.
7. Người dùng chạy thử, xem luồng dữ liệu để debug, rồi xuất mã nguồn khi đã ưng ý.

## Kiến trúc agent

Agent cha chỉ thiết kế, subagent hoàn thiện. Kết quả tìm kiếm và lỗi khi lắp nằm lại ở subagent, nên ngữ cảnh của agent cha luôn ngắn, kể cả với trang web lớn.

| Agent | Nhiệm vụ | Không làm |
|---|---|---|
| **Kiến trúc** | Chốt các trang, style và hợp đồng API | Chọn khối |
| **Cha FE** | Chia trang thành các vùng, vẽ wireframe | Tìm khối, viết code |
| **Cha BE** | Chia API theo nghiệp vụ, thiết kế các class cần có | Tìm khối, viết code |
| **Subagent** | Tìm khối, điền cấu hình, viết khối còn thiếu | Đổi style, cổng nối hoặc hợp đồng API |

### Bản thiết kế chung

Mọi agent dùng chung hai thứ, và phải có chúng trước khi chia việc:

- **Theme:** style được ghi thành các biến cụ thể như màu, font, khoảng cách và bo góc. Khối chỉ được dùng các biến này, nhờ vậy những phần do nhiều agent làm vẫn đồng nhất.
- **Hợp đồng API:** tên, dữ liệu vào và dữ liệu ra của từng API. Nhờ vậy FE và BE làm song song mà vẫn khớp nhau.

### Giao việc cho subagent

Agent cha giao việc bằng dữ liệu có cấu trúc, không bằng đoạn văn. Ví dụ với header:

```json
{
  "id": "header",
  "purpose": "Logo, menu, ô tìm kiếm sản phẩm",
  "size": { "width": "full", "height": 72 },
  "style": "japandi",
  "ports": { "out": { "search": "string" } }
}
```

Subagent chỉ nhận phần thiết kế này, theme và những API liên quan. Khi xong, nó báo lại một kết quả ngắn, không gửi code về agent cha.

### Quy trình của subagent

```mermaid
flowchart TD
    N[Nhận thiết kế khối] --> Q1{Thư viện có sẵn<br/>nguyên khối?}
    Q1 -->|có| D1[Lắp khối]
    Q1 -->|không| Q2{Ghép được từ<br/>các khối có sẵn?}
    Q2 -->|có| D2[Tự ghép]
    Q2 -->|không| Q3{Khối lớn<br/>và phức tạp?}
    Q3 -->|không| D3[Viết khối mới,<br/>đưa vào thư viện]
    Q3 -->|có| D4[Thiết kế các khối con,<br/>giao phần còn thiếu cho subagent mới]
    D4 --> N
```

Khi gặp khối lớn, subagent làm giống agent cha: thiết kế các khối con rồi giao việc. Vì vậy mọi cấp dùng chung một quy trình.

### Quy tắc giữ chi phí thấp

- **Chia theo vùng hoặc nghiệp vụ.** FE chia thành header, danh sách sản phẩm, footer, không tạo agent riêng cho một nút. BE chia thành đơn hàng, người dùng. Controller, service và repository của cùng một nghiệp vụ do một subagent làm, vì chúng phụ thuộc chặt vào nhau.
- **Tìm trước, chia sau.** Chỉ chia nhỏ khi thư viện không có khối phù hợp.
- **Tối đa 2 cấp subagent**, để việc chia nhỏ không kéo dài vô hạn.
- **Ngữ cảnh của subagent phải ngắn**, mục tiêu khoảng 1.000 token.
- **Công cụ MCP không trả về mã nguồn**, chỉ trả mô tả ngắn, `ok` hoặc lỗi.
- **Không viết trùng.** Nếu hai subagent cần cùng một khối mới, chỉ một agent viết, agent kia chờ và dùng lại.
- **Chọn model theo việc.** Agent kiến trúc và agent cha dùng model mạnh, vì lỗi thiết kế lan xuống mọi khối. Subagent dùng model rẻ hơn.

### Chi phí đo được

Đo ngày 30/12/2026 với `deepseek-flash`, mức suy luận `low`. Bốn mô tả trang (lớp yoga, tiệm nail, đám cưới, tiệm bánh), mỗi mô tả chạy ba lần cho mỗi cách. Số trong bảng là trung bình cho một trang:

| Cách làm | Input | Output | Chi phí | Chi phí nếu không có cache | Thời gian |
|---|---|---|---|---|---|
| **Vẽ wireframe rồi ghép khối (hiện tại)** | 4.274 | **2.197** | **0,00174 USD** | 0,00196 USD | 8 giây |
| Một agent ghép khối ngay, không có wireframe (giai đoạn 1) | 4.845 | 1.529 | 0,00115 USD | 0,00164 USD | 6 giây |
| AI viết dự án React + Hono đầy đủ | 199 | 20.372 | 0,01225 USD | 0,01225 USD | 53 giây |
| AI viết code gọn nhất có thể (một Worker, không framework) | 203 | 8.422 | 0,00508 USD | 0,00508 USD | 22 giây |

So với dự án React đầy đủ, cách hiện tại tốn ít output hơn khoảng 9 lần và rẻ hơn khoảng 7 lần (6 lần nếu không có cache). So với code gọn nhất, output ít hơn khoảng 4 lần và rẻ hơn khoảng 3 lần. Đổi lại, nó đọc nhiều input hơn khoảng 21 lần, vì phải gửi quy tắc và mô tả khối.

Bước wireframe làm output tăng khoảng 40% so với ghép ngay. Đổi lại, người dùng sửa bố cục mà không tốn token, và bố cục không ưng ý bị bỏ khi mới tốn khoảng một phần ba. Số đo của wireframe là khi người dùng đồng ý ngay, không sửa gì.

Khi đọc các số này cần nhớ:

- Output gồm cả phần model suy luận. Ở hai cách tự viết code, phần này chiếm một tỷ lệ lớn, nên khoảng cách có thể khác với model khác hoặc khi tắt suy luận.
- Hai cách tự viết code chỉ được gọi một lần. Code không có lỗi cú pháp nhưng chưa được chạy thử, và token để sửa lỗi nếu có chưa được tính.
- Chi phí viết các khối trong thư viện chưa được tính. Nó chỉ phát sinh một lần cho mỗi khối.
- Các mô tả đều nằm trong khả năng của thư viện, trừ bản đồ nhúng. Trang cần khối chưa có sẽ tốn hơn.
- Chi phí tính theo giá ngoài giờ cao điểm. Giờ cao điểm đắt gấp đôi, tỷ lệ giữa các cách không đổi.

Đo lại bằng `pnpm measure` (thêm `WAYS=blocks` để chỉ đo cách ghép khối) khi `pnpm dev` đang chạy và đã nạp khối. Lệnh này gọi model thật nên có tốn tiền.

Phần nhiều agent chưa được đo. Ước tính ban đầu cho trang 10 khối là agent cha cùng 4 subagent, mỗi vùng một agent, tốn hơn một agent làm hết khoảng 1,3 lần. Mỗi khối một agent tốn hơn khoảng 2 lần. Web Factory dự kiến chia theo vùng: đắt hơn một agent, đổi lại chạy song song được và ngữ cảnh không phình ra khi trang web lớn lên. Giai đoạn 2 phải so với số đo ở bảng trên.

## Công nghệ

| Phần | Lựa chọn |
|---|---|
| Ngôn ngữ | TypeScript cho toàn bộ dự án: FE, BE, MCP và các khối |
| FE | React 19 |
| Component và theme | [Astryx](https://github.com/meta/astryx) (`@astryxdesign/core`), dùng StyleX |
| Dữ liệu từ server, định tuyến, bảng, form | TanStack (Query, Router, Table, Form) |
| State của giao diện | Zustand |
| BE | Cloudflare Workers, đề xuất dùng [Hono](https://hono.dev) để viết API |
| Máy chủ MCP | TypeScript, nằm trong Worker API tại `/mcp/<mã dự án>` |
| Model AI | Claude, GPT và DeepSeek, người dùng chọn model trên giao diện |
| DB | Cloudflare D1 (SQLite) |
| Ảnh và file | Cloudflare R2 |

Các quy ước đi kèm:

- **Khối BE viết cho Workers, không viết cho Node.js thuần.** Workers chỉ hỗ trợ một phần API của Node.js, nên khối ưu tiên API chuẩn web như `fetch`, `Request` và `Response`. Thư viện npm cần chạy được trên Workers mới được dùng.
- **Code BE viết theo OOP và SOLID.** Chia tầng controller, service và repository. Mỗi class theo một interface, nằm trong một file riêng và nhận phụ thuộc qua constructor. Code được refactor sau khi unit test đạt, rồi chạy lại test.
- **TanStack Query giữ dữ liệu từ server, Zustand giữ state của giao diện.** Không chép dữ liệu từ server sang Zustand, để luồng dữ liệu chỉ có một nguồn và dễ debug.
- **Theme của trang là theme của Astryx**, được tính từ [phong cách](#phong-cách) mà agent chọn. Các khối dùng component và biến của Astryx.
- **Khối được biên dịch một lần khi lưu vào thư viện.** DB lưu mã nguồn, JS đã biên dịch và danh sách quy tắc CSS của khối. Runtime chỉ việc tải về, không phải rebuild app.
- **Mỗi trang có một file CSS, ghép từ quy tắc của mọi khối trong trang.** Không nạp CSS riêng cho từng khối: StyleX đánh số thứ tự ưu tiên theo tập quy tắc nó nhận được, nên các file tách rời sẽ ghi đè lẫn nhau.
- **Khối chỉ import từ danh sách thư viện dùng chung** (React, Astryx, StyleX…). Các thư viện này build một lần và nạp qua import map, nên khối không mang theo bản React riêng.
- **Khối và blueprint được định nghĩa bằng JSON Schema**, và máy chủ MCP dùng chung code kiểm tra với runtime. Nhờ vậy, blueprint được MCP chấp nhận cũng hợp lệ với runtime.
- **Khóa phiên bản Astryx**, vì thư viện này còn ở bản beta.

### Kết nối model AI

Mỗi hãng có một class kế thừa `BaseAiProvider` và theo interface `IAiProvider`. `container.ts` chỉ tạo class cho hãng có API key, rồi truyền vào service. Muốn thêm hãng mới thì thêm một class và đăng ký ở đó, không phải sửa service.

Danh sách model lấy trực tiếp từ API của từng hãng, nên model mới tự xuất hiện trên giao diện. Nếu một hãng lỗi, các hãng còn lại vẫn dùng được.

API gọi model chỉ mở khi chạy trên máy cá nhân. Trước khi triển khai cần có đăng nhập, nếu không thì ai có địa chỉ cũng tiêu được tiền AI.

## Chạy trên máy cá nhân

```bash
pnpm install
cp apps/api/.env.example apps/api/.env   # điền ít nhất một API key
pnpm dev                                 # mở http://localhost:5173
```

Sau khi sửa `.env`, chạy lại `pnpm dev`.

Để xem trang mẫu, giữ `pnpm dev` đang chạy rồi mở terminal khác:

```bash
pnpm seed   # nạp các khối và dự án mẫu, rồi in ra địa chỉ để mở
```

Các phong cách được `pnpm dev` tự nạp, và đổi được trong thẻ material. Thêm `?style=<mã>` vào địa chỉ của trang, như `/preview/newsletter/?style=bauhaus`, để xem thử trang đó trong phong cách khác.

Sau khi nạp khối, nhập mô tả ở `http://localhost:5173` rồi nhấn Enter. Model AI chọn ở trang Cài đặt. Muốn một AI khác, như Claude Code, tự ghép trang thì nối nó vào MCP:

```bash
claude mcp add --transport http web-factory http://localhost:8787/mcp/my-site   # trang ở /preview/my-site/
```

Khối đã nạp thì không bị ghi đè. Muốn nạp lại từ đầu, tắt `pnpm dev`, xóa `apps/api/.wrangler/state` rồi chạy lại hai lệnh trên. Việc này xóa cả dữ liệu của các dự án trên máy.

## Triển khai trên Cloudflare

| Thành phần | Dịch vụ | Lý do |
|---|---|---|
| Giao diện Web Factory | Workers Static Assets | Request tới file tĩnh miễn phí |
| API và điều phối agent | Workers, Durable Objects | Giữ trạng thái dựng trang và đẩy cập nhật trực tiếp tới trình duyệt |
| Thư viện khối, blueprint | D1 | Tính tiền theo lượng dùng, không có phí máy chủ chạy liên tục |
| BE của trang đang dựng | [Dynamic Workers](https://developers.cloudflare.com/dynamic-workers/) | Chạy code lấy từ DB trong sandbox, không cần deploy lại |
| Dữ liệu của trang đang dựng | SQLite trong Durable Objects | Mỗi dự án có một DB riêng, tạo ngay khi cần |
| Ảnh và file | R2 | Không tính phí băng thông tải ra |

### Chi phí hạ tầng

Giá theo tài liệu Cloudflare, kiểm tra ngày 28/12/2026, chưa gồm chi phí gọi model AI:

| Hạng mục | Chi phí |
|---|---|
| **Nền tảng Web Factory** | Từ 5 USD/tháng. Cần gói Workers Paid vì Dynamic Workers không có ở gói miễn phí |
| Request | 10 triệu/tháng có sẵn, sau đó 0,30 USD mỗi triệu |
| CPU | 30 triệu ms/tháng có sẵn, sau đó 0,02 USD mỗi triệu ms |
| Dynamic Workers | 1.000 worker/tháng có sẵn, sau đó 0,002 USD cho mỗi worker mỗi ngày |
| D1 | 25 tỷ dòng đọc, 50 triệu dòng ghi mỗi tháng và 5 GB có sẵn |
| **Trang web đã xuất** | Có thể là 0 USD với gói miễn phí: 100.000 request/ngày, 10 ms CPU mỗi request, D1 tối đa 500 MB mỗi DB |

Nguồn: [Workers](https://developers.cloudflare.com/workers/platform/pricing/), [Dynamic Workers](https://developers.cloudflare.com/dynamic-workers/pricing/), [D1](https://developers.cloudflare.com/d1/platform/pricing/), [giới hạn D1](https://developers.cloudflare.com/d1/platform/limits/).

### Quy tắc giữ chi phí triển khai thấp

- **Mỗi dự án một Dynamic Worker**, không phải mỗi khối một worker. Cloudflare tính tiền theo từng worker, và mỗi lần đổi code được tính là một worker mới.
- **Dùng ID cố định cho mỗi phiên bản blueprint**, để nhiều request tới cùng một phiên bản chỉ tính một lần.
- **Gộp thay đổi trước khi chạy lại BE.** Sửa FE không tạo worker mới.
- **Đánh index cho các cột dùng để lọc**, vì D1 tính tiền theo số dòng phải quét, không phải số dòng trả về.
- **Người dùng triển khai trang đã xuất trên tài khoản Cloudflare của họ**, nên Web Factory không phải trả phí cho trang đó.
- **Đặt giới hạn CPU cho từng dự án và giới hạn chi tiêu cho tài khoản.**

### Giới hạn cần kiểm chứng sớm

- **Biên dịch khối trên Workers:** đã thử được trong máy bằng `wrangler dev`, xem [kết quả](spikes/block-compile/README.md). Chưa đo thời gian CPU trên Cloudflare thật.
- **Kiểm tra kiểu của khối mới:** bước biên dịch chỉ bỏ phần kiểu, không báo lỗi kiểu. Cần chọn nơi chạy TypeScript để kiểm tra trước khi khối vào thư viện.
- **D1:** mỗi DB tối đa 10 GB và xử lý lần lượt từng truy vấn. Trang web cần nhiều hơn phải chia DB hoặc dùng DB ngoài.

## Khái niệm chính

### Khối (block)

Khối là một đơn vị code dùng lại được, thuộc FE (hero, form, bảng) hoặc BE (API, xác thực, truy vấn dữ liệu). Mỗi khối gồm:

- **Mô tả ngắn** để AI tìm và chọn.
- **Cấu hình** (`props`) mà AI được phép thay đổi, như tiêu đề hay số cột. Màu sắc và font lấy từ theme.
- **Cổng vào và cổng ra** có kiểu dữ liệu, quyết định khối này nối được với khối nào.
- **Mã nguồn TypeScript** và bản đã biên dịch. Runtime và phần xuất mã nguồn dùng, AI không cần đọc.

Kiểu của `props` và cổng viết bằng một phần nhỏ của JSON Schema: `string`, `number`, `integer`, `boolean`, `array` và `object`. Chuỗi có thể kèm `format`: `identifier` cho tên bảng và cột, `link` cho liên kết, `image` cho địa chỉ ảnh. Hai cổng nối được với nhau khi mọi dữ liệu bên gửi có thể phát ra đều hợp lệ với bên nhận. Ví dụ, khối `fe.email-form@2`:

```json
{
  "id": "fe.email-form@2",
  "description": "Form with one email field.",
  "props": {
    "type": "object",
    "properties": { "button": { "type": "string", "default": "Send" } }
  },
  "ports": {
    "in": {
      "status": { "type": "object", "properties": { "ok": { "type": "boolean" } }, "required": ["ok"] }
    },
    "out": {
      "submit": { "type": "object", "properties": { "email": { "type": "string" } }, "required": ["email"] }
    }
  },
  "permissions": [],
  "privacy": { "personal": ["email"] }
}
```

Mô tả khối và thông báo lỗi viết bằng tiếng Anh, vì người đọc là model AI và tiếng Anh tốn ít token hơn.

Cách các cổng thành code:

- **Khối FE** là một component React. `props` và cổng vào đều thành prop; cổng ra `submit` thành prop `onSubmit`, trả về Promise và báo lỗi khi BE thất bại.
- **Khối BE** là một class. Mỗi cổng vào là một phương thức, trả về dữ liệu cho các cổng ra. Khối cần bảng thì khai báo trong `createSchema`.

### Blueprint

Blueprint mô tả toàn bộ trang web. Mỗi subagent viết phần của mình, hệ thống ghép lại thành một blueprint hoàn chỉnh. AI chỉ phải viết code khi thư viện thiếu khối. Ví dụ, một trang có form đăng ký nhận tin và lưu email vào DB:

```json
{
  "language": "vi",
  "blocks": [
    { "id": "hero", "use": "fe.hero@1", "props": { "title": "Cà phê Sớm Mai" } },
    { "id": "form", "use": "fe.email-form@2", "props": { "button": "Đăng ký" } },
    { "id": "save", "use": "be.db-insert@1", "props": { "table": "subscribers", "columns": ["email"] } }
  ],
  "pages": [
    { "path": "/", "blocks": ["hero", "form"] }
  ],
  "connections": [
    { "from": "form.submit", "to": "save.input" },
    { "from": "save.result", "to": "form.status" }
  ]
}
```

Khi lưu, code kiểm tra toàn bộ blueprint, không cần gọi AI:

- Khối, `props` và kiểu dữ liệu của các nối phải đúng.
- Mọi cổng đều phải được nối. Nếu không, trang có thể hỏng mà không ai biết, như form không báo đã gửi hay chưa.
- Danh sách công khai không được chứa email hoặc số điện thoại mà form thu thập. Khối khai báo việc này trong `privacy`.
- Liên kết như `/menu` hoặc `#pricing` phải trỏ đến trang hoặc khối có thật.

`language` là ngôn ngữ của trang, dùng cho các chữ có sẵn trong component như "Bắt buộc". Code không biết khách gõ gì vào ô tự do, nên sau khi tạo trang, giao diện liệt kê những cột ai cũng xem được.

Blueprint cũng cung cấp dữ liệu cho hoạt ảnh dựng trang (`blocks`, `pages`) và cho góc nhìn backend (`connections`), nên hai phần này không cần gọi thêm AI.

### Công cụ MCP

| Công cụ | Chức năng |
|---|---|
| `search_blocks` | Tìm khối cho nhiều phần của trang trong một lần gọi. Trả về mô tả ngắn, cấu hình và các cổng, tối đa 20 khối |
| `apply_blueprint` | Tạo hoặc sửa từng phần blueprint, rồi kiểm tra và lưu. Trả về `ok` hoặc danh sách lỗi |
| `draw_wireframe` (chỉ trong app) | Kiểm tra và lưu wireframe AI đề xuất |
| `fill_wireframe` (chỉ trong app) | Điền nội dung, thêm khối BE và nối cổng cho wireframe đã duyệt. Không đổi được bố cục |
| `design_blocks` (giai đoạn 2) | Lưu thiết kế các khối trống, hiện wireframe và để hệ thống tạo subagent |
| `propose_block` (giai đoạn 2) | Gửi khối mới khi thư viện chưa có khối phù hợp |

- **Không có công cụ xem riêng từng khối.** Mô tả một khối chỉ khoảng 200–300 ký tự, nên trả về luôn trong kết quả tìm kiếm để bớt một lượt gọi model.
- **Blueprint có lỗi được giữ làm bản nháp**, nên AI chỉ gửi lại phần sai. Nối sai tự bị bỏ khỏi bản nháp. Mỗi lần bị từ chối đều được ghi log để biết AI hay sai ở đâu.
- **Lưu thành công là dừng.** Agent không gọi model thêm một lượt chỉ để nói đã xong.
- **Agent trong ứng dụng gọi thẳng các công cụ của nó**, không qua mạng. Nó nhận mô tả khối ngay trong yêu cầu nên không cần `search_blocks`. Cách này dùng được khi thư viện còn dưới 60 khối mỗi loại. Máy chủ MCP dành cho AI bên ngoài, có `search_blocks` và `apply_blueprint`.

## Chạy, debug và xuất mã nguồn

### Chạy trên Web Factory

Cả FE và BE của trang web chạy thật trên Web Factory. Runtime ghi lại dữ liệu đi qua từng kết nối trong blueprint, nên người dùng có thể:

- Xem một yêu cầu đi từ giao diện qua từng khối BE đến DB và quay về.
- Mở một kết nối để xem dữ liệu vào, dữ liệu ra và thời gian xử lý.
- Thấy ngay lỗi xảy ra ở khối nào.

Mật khẩu, token và dữ liệu nhạy cảm được che trước khi ghi lại.

Một lần gửi dữ liệu đi như sau:

1. Khối FE phát dữ liệu ở cổng ra. Trình duyệt gửi tên cổng và dữ liệu về Worker chính.
2. Worker chính chỉ nhận cổng ra của khối FE và kiểm tra kiểu dữ liệu, nên người ngoài không gọi thẳng được khối BE.
3. Dynamic Worker của dự án chạy lần lượt mọi khối BE trong cùng một lần gọi, để chỉ tính tiền một request.
4. Dữ liệu tới các cổng vào của khối FE được trả về và hiển thị.

### Xuất mã nguồn

Khi trang web đã chạy đúng, người dùng xuất ra một dự án TypeScript hoàn chỉnh gồm React, BE chạy trên Workers, file cấu hình `wrangler` và migration của D1. Dự án này không cần Web Factory và triển khai lên Cloudflare bằng `wrangler deploy`.

- Blueprint được chuyển thành code nối các khối bằng template, không tốn token.
- Khối không được phụ thuộc vào Web Factory. Phần ghi luồng dữ liệu nằm ở runtime, không nằm trong khối, nên mã nguồn xuất ra không có code thừa.
- Khối truy cập dữ liệu qua một lớp `db` chung. Khi chạy trên Web Factory, lớp này dùng SQLite trong Durable Objects. Khi xuất ra, nó dùng D1. Cả hai đều là SQLite nên câu lệnh SQL giữ nguyên.
- Bản xuất phải biên dịch được và cho kết quả giống bản chạy trên Web Factory.

### Môi trường cách ly

Code của khối chạy tách khỏi hệ thống chính, để lỗi hoặc code độc hại không ảnh hưởng đến Web Factory và dự án khác.

- **FE** được cách ly bằng CSP `sandbox`: không đọc được cookie hay bộ nhớ của Web Factory, và chỉ gửi được yêu cầu tới BE của chính dự án. Khi triển khai, đặt trên domain riêng.
- **BE** của mỗi dự án chạy trong một Dynamic Worker riêng, chỉ nhận những tài nguyên được cấp. Mặc định chặn mạng, giới hạn thời gian CPU và số request gửi đi.
- **Quyền được áp dụng theo dự án.** Quyền của dự án là tổng các quyền mà những khối trong đó đã khai báo. Các khối cùng dự án dùng chung sandbox, nên khối cần quyền nhạy cảm phải được người duyệt.

## Trải nghiệm người dùng

Màn hình đầu tiên chỉ có một ô nhập "Bạn muốn làm gì?". Sau khi gửi, app chuyển sang màn hình làm việc:

| Vùng | Nội dung |
|---|---|
| Menu dọc bên trái | Mặc định thu gọn, chỉ hiện icon kèm chú thích. Chọn model nằm ở trang cài đặt |
| Thẻ material, khoảng 30% | Bảng màu, chữ và các khối mẫu trong phong cách đang chọn. Ô nhập nằm ở đáy thẻ để yêu cầu sửa tiếp |
| Thẻ trang web, khoảng 70% | Wireframe, sau đó là trang thật |

Đã có tất cả phần trên, trừ ô nhập để sửa tiếp.

Trang của app không cuộn, chỉ nội dung trong hai thẻ cuộn. Người dùng kéo được ranh giới giữa hai thẻ. Trên màn hình nhỏ, hai thẻ thành hai tab.

- **Duyệt wireframe trước:** người dùng kéo thả để đổi thứ tự, thêm hoặc bớt phần của trang. Việc sửa này chạy bằng code, không gọi AI. Ghép khối chỉ bắt đầu khi người dùng bấm đồng ý, nên không tốn token cho bố cục sẽ bị bỏ.
  - **Bước 1, vẽ:** AI chỉ thấy tên và mô tả của khối FE. Nó chọn phong cách, các trang, thứ tự các phần và viết một câu cho mỗi phần. Kết quả và mô tả ban đầu được lưu trong bảng `wireframes`.
  - **Bước 2, sửa:** kéo thả bằng chuột, ngón tay hoặc bàn phím, sửa câu mô tả, thêm hoặc bớt phần và trang, hoàn tác. Nhiều trang dùng chung được một phần, như menu.
  - **Bước 3, ghép:** code đặt sẵn trang, thứ tự và khối theo wireframe đã duyệt. AI chỉ điền nội dung, thêm khối BE và nối cổng, nên không thể đổi bố cục người dùng đã chốt.
  - Sau khi có trang, người dùng vẫn mở lại được wireframe để sửa rồi ghép lại. Lần ghép lại viết lại toàn bộ nội dung và tốn token như lần đầu. Trang cũ giữ nguyên cho đến khi ghép xong.
- **Đổi phong cách lúc nào cũng được**, vì theme tách khỏi blueprint của khối và không cần gọi AI.
- **Xem trực tiếp:** từng khối bay vào thay thế phần wireframe của nó.
- **Đổi chiều không gian:** lật góc nhìn để ra phía sau giao diện, thấy các khối BE và dữ liệu chạy giữa chúng. Khi bấm một nút ở mặt trước, có thể theo dõi yêu cầu đó đi qua từng khối ở mặt sau.
- **Chuyển cảnh liền mạch:** mọi lần chuyển trang đều có hoạt ảnh. Người dùng bật chế độ giảm chuyển động trên thiết bị sẽ thấy phiên bản đơn giản hơn.

## Thư viện lớn dần

Khối và logic được lưu trong DB, runtime tải khi cần, nên thêm khối mới không phải rebuild app.

Khi chưa có khối phù hợp:

1. Subagent viết riêng khối còn thiếu, không viết lại cả trang.
2. Khối được kiểm tra tự động: cổng vào ra, chạy thử trong môi trường cách ly, bảo mật.
3. Khối đạt yêu cầu được duyệt theo chế độ đã chọn.
4. Khối đã duyệt được lưu vào thư viện và các dự án sau dùng lại được.

### Chế độ duyệt

| Chế độ | Cách hoạt động | Phù hợp khi |
|---|---|---|
| **Cần người duyệt** (mặc định) | Khối chờ người xem code và kết quả kiểm tra rồi mới vào thư viện | Thư viện dùng chung, khối đụng đến xác thực, thanh toán hoặc dữ liệu cá nhân |
| **Tự động (bypass)** | Khối vào thư viện ngay khi qua kiểm tra | Thử nghiệm, dự án cá nhân |

Chế độ tự động chỉ bỏ qua bước người duyệt, không bỏ qua kiểm tra tự động. Khối được duyệt tự động có nhãn riêng để xem lại hoặc thu hồi sau.

### Nguyên tắc cập nhật

Hai nguyên tắc giữ cho việc cập nhật an toàn:

- **Phiên bản đã phát hành thì không sửa.** Thay đổi sẽ tạo phiên bản mới, nên trang web cũ không tự nhiên bị hỏng.
- **Code từ DB luôn chạy trong [môi trường cách ly](#môi-trường-cách-ly)**, vì một phần code này do AI viết. Dự án chỉ truy cập được những tài nguyên mà các khối của nó đã khai báo.

## Phong cách

Mỗi phong cách là một file JSON ngắn: bốn màu, hai font, độ bo góc, viền, bóng, hoạ tiết nền và nhịp chuyển động. Code tính ra toàn bộ theme của Astryx từ đó, nên AI chỉ cần ghi mã của phong cách vào blueprint, ví dụ `"style": "japandi"`.

- **12 phong cách có sẵn:** Japandi, Neo-brutalism, Editorial, Swiss, Aurora, Cyberpunk, Retro 70s, Art Deco, Botanical, Candy Pop, Quiet Luxury và Bauhaus.
- **Màu được giữ đúng như đã chọn.** Màu chữ phụ, màu liên kết và chữ trên nút được tính để luôn đọc được (độ tương phản từ 4,5). Phong cách có màu chữ hoặc màu nhấn khó nhìn thì bị từ chối.
- **11 font mở (OFL) có đủ dấu tiếng Việt**, phục vụ dạng file tĩnh nên không tốn phí. Trình duyệt chỉ tải font mà trang dùng.
- **Lưu trong bảng `styles` của D1.** File gốc nằm ở `packages/styles/seeds`. `pnpm dev` tự nạp vào DB trên máy. Với môi trường mới, chạy `pnpm seed:styles --remote` sau khi chạy migration. Chạy lại nhiều lần cũng không ghi đè phong cách đã có.
- **Phong cách đã phát hành thì không sửa**, giống như khối, để trang cũ không tự đổi diện mạo. Muốn khác thì tạo mã mới.

Bước sau, app tự tạo phong cách mới theo yêu cầu của người dùng: AI viết file JSON này, code kiểm tra bằng cùng một bộ quy tắc rồi lưu vào `styles`. Một lệnh xuất sẽ ghi các phong cách mới ra `packages/styles/seeds` để mang sang môi trường khác.

## Lộ trình

- [x] **Giai đoạn 1: Chứng minh ý tưởng.** Định dạng khối và blueprint, khoảng 10–15 khối FE và BE, máy chủ MCP, runtime dựng trang, BE chạy trong Dynamic Workers. Kiểm chứng việc biên dịch khối trên Workers. Dùng một agent duy nhất và đo token để có số liệu gốc.
- [ ] **Giai đoạn 2: Nhiều agent.** Agent kiến trúc, agent cha, subagent và hợp đồng API. Khối mới cần người duyệt. So sánh token và thời gian với giai đoạn 1.
- [ ] **Giai đoạn 3: Thiết kế và xem trực tiếp.** Làm trước giai đoạn 2.
  - [x] Hệ thống phong cách: 12 phong cách trong DB, agent tự chọn theo chủ đề.
  - [x] Bố cục app mới: màn hình mở đầu, menu dọc, hai thẻ và trang cài đặt.
  - [x] Wireframe: AI đề xuất, người dùng kéo thả và duyệt, rồi mới ghép khối.
  - [ ] Ghép lại chỉ phần đã đổi, để việc đổi thứ tự sau khi có trang không tốn token.
  - [ ] Thêm kiểu bố cục cho các khối chính, để các phong cách khác nhau rõ hơn.
  - [ ] App tự tạo phong cách mới theo yêu cầu, và xuất ra seed.
  - [ ] Sửa trang bằng lời, sửa chữ trực tiếp và hoạt ảnh các khối bay vào.
- [ ] **Giai đoạn 4: Góc nhìn backend.** Lật không gian, hiển thị luồng dữ liệu đang chạy, debug từng kết nối.
- [ ] **Giai đoạn 5: Xuất mã nguồn.** Dự án TypeScript hoàn chỉnh, triển khai được lên Cloudflare.
- [ ] **Giai đoạn 6: Thư viện tự lớn.** Chế độ duyệt tự động, thu hồi khối, quản lý phiên bản.

## Đo lường

- **Token cho mỗi trang web**, so với để AI viết toàn bộ code từ cùng một mô tả.
- **Số subagent và token trung bình của mỗi subagent**, để phát hiện khi việc chia nhỏ tốn hơn phần tiết kiệm được.
- **Chi phí Cloudflare cho mỗi dự án**, nhất là số Dynamic Worker tạo ra mỗi ngày.
- **Thời gian dựng xong một trang.**
- **Tỷ lệ dùng lại:** phần trăm khối lấy từ thư viện thay vì phải viết mới.
- **Tỷ lệ thành công ngay lần đầu:** phần trăm blueprint hợp lệ mà không cần AI sửa.
- **Tỷ lệ xuất thành công:** phần trăm dự án xuất ra biên dịch và chạy được ngay.

## Cần quyết định

- **Phạm vi thư viện:** dùng chung cho mọi người dùng, hay có thêm thư viện riêng?
- **Lưu trữ trang web hoàn chỉnh:** chỉ xuất mã nguồn để người dùng tự triển khai, hay Web Factory cũng chạy trang giúp họ? Cách thứ hai phát sinh chi phí theo số trang và lượng truy cập.
