import { toastController } from "@ionic/vue";

export const showToast = async (
  message: string, 
  duration: number = 2000,
  position: "top" | "middle" | "bottom" = "bottom",
  color: string = "dark",
) => {
  const toast = await toastController.create({
    message,
    duration,
    position,
    color,
  });
  await toast.present();
};