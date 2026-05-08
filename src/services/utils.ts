
class Utils {
  static formatBytes(bytes: number): string {
    const gb = bytes / 1024 / 1024 / 1024;
    return gb >= 1
      ? gb.toFixed(2) + " GB"
      : (bytes / 1024 / 1024).toFixed(2) + " MB";
  }
}
export default Utils;