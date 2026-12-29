import { AspectRatio } from "@astryxdesign/core/AspectRatio";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { VStack } from "@astryxdesign/core/VStack";

type ImageGalleryProps = { title?: string; images: { src: string; alt: string }[] };

export default function ImageGallery({ title, images }: ImageGalleryProps) {
  return (
    <VStack as="section" gap={4} padding={6} maxWidth={960} style={{ marginInline: "auto" }}>
      {title && <Heading level={2}>{title}</Heading>}
      <Grid columns={{ minWidth: 220 }} gap={3}>
        {images.map(({ src, alt }, index) => (
          <AspectRatio key={index} ratio={4 / 3} fit="cover">
            <img src={src} alt={alt} loading="lazy" />
          </AspectRatio>
        ))}
      </Grid>
    </VStack>
  );
}
