// Display helpers for the Files and Links tabs of Shared Media.

/** "96 KB", "2.3 MB". */
export function formatFileSize(sizeKb: number): string {
  if (sizeKb < 1024) return `${Math.round(sizeKb)} KB`;
  return `${(sizeKb / 1024).toFixed(1)} MB`;
}

/** "pdf" from "Chat_List_Wireframe.pdf"; "file" when there is no extension. */
export function fileExtension(fileName: string): string {
  const dot = fileName.lastIndexOf('.');
  return dot > 0 && dot < fileName.length - 1 ? fileName.slice(dot + 1).toLowerCase() : 'file';
}

/** "reactnative.dev" from "https://reactnative.dev/docs/flatlist". */
export function linkDomain(url: string): string {
  const match = /^[a-z]+:\/\/([^/?#]+)/i.exec(url);
  return (match ? match[1] : url).replace(/^www\./, '');
}
