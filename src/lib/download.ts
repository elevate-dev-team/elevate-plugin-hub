export function getDownloadUrl(fileUrl: string, pluginName: string, version: string, fileType: string): string {
  const fileName = `${pluginName}-v${version}.${fileType}`;
  return `/api/download?url=${encodeURIComponent(fileUrl)}&name=${encodeURIComponent(fileName)}`;
}
