import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';

export async function takePhoto(): Promise<string> {
  const image = await Camera.getPhoto({
    quality: 50,
    width: 300,
    allowEditing: false,
    resultType: CameraResultType.DataUrl,
    source: CameraSource.Camera,
  });
  return image.dataUrl!;
}