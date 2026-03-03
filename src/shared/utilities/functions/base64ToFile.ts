
  export function base64ToFile(
    base64String: string,
    fileName: string,
    mimeType = "image/jpeg"
  ): File {
    try {
      const byteString = atob(base64String);
      const ab = new ArrayBuffer(byteString.length);
      const ia = new Uint8Array(ab);
      for (let i = 0; i < byteString.length; i++) {
        ia[i] = byteString.charCodeAt(i);
      }
      return new File([ab], fileName, { type: mimeType });
    } catch (error) {
      console.error("Invalid base64 string", error);
      throw error;
    }
  }
