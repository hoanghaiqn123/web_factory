---
paths:
  - "apps/api/**"
  - "apps/mcp/**"
  - "packages/runtime/**"
  - "packages/blocks/be/**"
---

# Quy tắc OOP cho code BE

Ràng buộc về Cloudflare và bảo mật nằm trong `backend.md`. File này quy định cách tổ chức code.

## Cấu trúc thư mục

```text
src/
  index.ts         Điểm vào của Worker, chỉ gắn xử lý lỗi và route gốc
  container.ts     Nơi duy nhất tạo đối tượng và nối các class với nhau
  routes/          Khai báo endpoint, mỗi nhóm chức năng một file
  controllers/     Nhận request, kiểm tra đầu vào, gọi service, trả response
  services/        Nghiệp vụ
  repositories/    Truy cập dữ liệu, nơi duy nhất có SQL
  interfaces/      Interface của controller, service, repository
  models/          Kiểu dữ liệu nghiệp vụ
  dtos/            Kiểu và schema của dữ liệu vào, ra API
  middlewares/     Xác thực, xử lý lỗi, ghi log
  errors/          Các class lỗi
```

- Phụ thuộc chỉ đi một chiều: route → controller → service → repository. Controller không gọi repository. Service không biết về HTTP. Repository không chứa nghiệp vụ.
- Khối BE có API riêng cũng dùng cấu trúc này. Khối chỉ làm một việc, như gửi email, chỉ cần những tầng nó dùng.

## Đặt tên file

- Tên file chỉ dùng chữ cái, viết theo PascalCase. Không dùng dấu chấm, dấu gạch ngang hoặc gạch dưới để ngăn cách từ.
- Tên file trùng với tên class hoặc interface bên trong, kể cả chữ hoa: `AiController.ts` chứa `AiController`, `IAiController.ts` chứa `IAiController`. Chỉ file interface mới thêm tiền tố `I`.
- File không chứa class cũng theo PascalCase: `AiRoute.ts`, `AiDto.ts`, `models/Ai.ts`.
- Ngoại lệ: `index.ts` và `container.ts` giữ chữ thường. File test là tên file được test thêm `.test.ts`, như `AiService.test.ts`, vì Vitest nhận diện test theo đuôi này. File cấu hình giữ tên mà công cụ yêu cầu.
- Đổi tên chỉ khác chữ hoa, chữ thường thì dùng `git mv`, vì macOS không phân biệt nên Git có thể bỏ sót.

## Route

- Không khai báo endpoint trong `index.ts`. Endpoint nằm trong `routes/`, mỗi nhóm chức năng một file: `AiRoute.ts`, `BlockRoute.ts`.
- Route phân cấp bằng `app.route`. `index.ts` gắn `ApiRoute` vào `/api`, `ApiRoute` gắn từng nhóm vào đường dẫn của nhóm đó, còn nhóm chỉ khai báo phần đường dẫn còn lại. Ví dụ: `/api` + `/ai` + `/models`.
- Middleware đặt ở cấp thấp nhất bao trọn nơi cần nó. Dùng chung cho mọi API thì đặt ở `ApiRoute`, dùng riêng cho một nhóm thì đặt ở route của nhóm.
- Route chỉ nối đường dẫn với controller và middleware lấy từ container, nên là `Hono` thuần, không cần class. Không kiểm tra đầu vào, không chứa nghiệp vụ, không `new` controller.
- `apps/mcp` theo cùng quy tắc: endpoint HTTP nằm trong `routes/`, `index.ts` chỉ gắn route.

## Class và interface

- Logic nằm trong class. Mỗi class phải `implements` một interface.
- Mỗi file chỉ có một class. Mỗi interface cũng nằm trong file riêng.
- Tên interface bắt đầu bằng `I`. Ví dụ: `interfaces/IOrderService.ts` chứa `IOrderService`, `services/OrderService.ts` chứa `OrderService`.
- Class buộc phải kế thừa class của Cloudflare, như `DurableObject`, vẫn phải `implements` interface. Giữ class đó mỏng và chuyển nghiệp vụ sang service.
- Kiểu dữ liệu thuần trong `models/` và `dtos/` dùng `type` hoặc `interface`, không cần class.
- Thuộc tính và phương thức để `private` nếu bên ngoài không dùng. Phụ thuộc để `private readonly`.

## Dependency injection

Mọi phụ thuộc được truyền qua constructor và khai báo bằng interface, kể cả khi service dùng service khác:

```ts
export class OrderService implements IOrderService {
  constructor(
    private readonly orderRepository: IOrderRepository,
    private readonly inventoryService: IInventoryService,
  ) {}

  async create(input: CreateOrderInput): Promise<Order> {
    await this.inventoryService.reserve(input.items);
    return this.orderRepository.insert(input);
  }
}
```

- Chỉ `container.ts` được `new` controller, service và repository.
- Không dùng singleton toàn cục, service locator, hoặc import thẳng một service đã tạo sẵn.
- Nối bằng tay trong `container.ts`. Không dùng thư viện DI cần `reflect-metadata`.
- Tạo container theo từng request, không giữ dữ liệu của request trong biến toàn cục.
- Hai service không được phụ thuộc vòng vào nhau. Nếu gặp, tách phần dùng chung thành service thứ ba.

## SOLID

- **S:** mỗi class có một lý do để thay đổi. Phải dùng chữ "và" để mô tả class thì nên tách.
- **O:** thêm loại xử lý mới bằng class mới, không nối dài `if` hoặc `switch` theo loại.
- **L:** class thay thế được interface của nó ở mọi nơi. Không ném lỗi "không hỗ trợ" cho phương thức mà interface yêu cầu.
- **I:** interface nhỏ, theo nhu cầu của nơi dùng. Không ép class viết phương thức nó không cần.
- **D:** service và controller phụ thuộc vào interface, không phụ thuộc vào class cụ thể, D1 hoặc SDK bên ngoài.

## Design pattern

Dùng pattern để bỏ code trùng lặp hoặc tách phần hay thay đổi, không dùng để trang trí. Chỉ áp dụng khi vấn đề đã có trong code.

| Vấn đề | Pattern |
|---|---|
| Nhiều repository lặp lại CRUD | Repository với class cha trừu tượng |
| Nhiều cách xử lý cho cùng một việc | Strategy |
| Các bước giống nhau, khác vài chi tiết | Template Method |
| Chọn class theo loại hoặc cấu hình | Factory |
| Bọc dịch vụ bên ngoài | Adapter |
| Thêm cache, log, thử lại mà không sửa class | Decorator (bọc class, không phải cú pháp `@`) |

Ưu tiên ghép qua constructor hơn kế thừa. Kế thừa tối đa một cấp, không tính class của Cloudflare.

## Clean code

- Tên nói rõ ý định. Không viết tắt, trừ từ phổ biến như `id`, `url`.
- Hàm làm một việc, khoảng 30 dòng trở xuống. Quá 3 tham số thì gom thành object.
- Kiểm tra điều kiện lỗi và thoát sớm, tránh lồng nhiều tầng.
- Không để số hoặc chuỗi khó hiểu trong code, đặt thành hằng có tên.
- Lỗi nghiệp vụ dùng class trong `errors/`. Middleware chuyển lỗi thành response. Không nuốt lỗi.
- Comment giải thích lý do, không kể lại code. Xóa code chết.

## Unit test và refactor

- Mỗi service có unit test. Thay phụ thuộc bằng class giả `implements` cùng interface, không cần DB hoặc mạng.
- Repository được test với DB cục bộ, vì lỗi thường nằm ở SQL.
- Làm theo thứ tự: viết code và test → test đạt → refactor → chạy lại test. Chưa refactor và chạy lại test thì chưa xong.
- Dùng skill `refactor-be` cho giai đoạn refactor.
