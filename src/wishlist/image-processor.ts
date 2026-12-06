export type ImageProcessor = {
  removeBackground(bytes: Uint8Array): Promise<Uint8Array>;
};
