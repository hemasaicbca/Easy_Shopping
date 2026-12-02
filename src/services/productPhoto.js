export function productPhoto(product) {
  const src = product.images?.[0];
  const representative = product.imageMetadata?.representative && src?.startsWith('https://images.pexels.com/photos/');
  const photo = { src, decoding: 'async' };
  if (representative) {
    photo.srcSet = [400, 800, 1200].map(width => {
      const url = new URL(src);
      url.searchParams.set('w', width);
      return `${url.href} ${width}w`;
    }).join(', ');
  }
  return photo;
}
