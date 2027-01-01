const images = new Map<string, Promise<HTMLImageElement>>();

export const loadImage = (src: string): Promise<HTMLImageElement> => {
  let pending = images.get(src);
  if (!pending) {
    pending = new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => {
        // The next one to ask tries again
        images.delete(src);
        reject(new Error(`Could not load ${src}`));
      };
      image.src = src;
    });
    images.set(src, pending);
  }
  return pending;
};
