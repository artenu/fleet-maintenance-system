// src/services/attachmentService.ts
// Unggah file (staged) → id-nya dipakai aksi BE terkait (attachmentIds)
import { apiClient, unwrapApiData } from "@/lib/api-client";
import type { ApiSuccessResponse } from "@/types/api";
import type { AttachmentCategoryDto, AttachmentDto } from "@/types/apiDtos";

export const attachmentService = {
  async upload(
    file: File,
    category: AttachmentCategoryDto,
  ): Promise<AttachmentDto> {
    const form = new FormData();
    form.append("category", category);
    form.append("file", file);
    const response = await apiClient.post<ApiSuccessResponse<AttachmentDto>>(
      "/attachments",
      form,
      { headers: { "Content-Type": "multipart/form-data" } },
    );
    return unwrapApiData(response);
  },

  /** Unggah beberapa file berurutan, kembalikan id-nya */
  async uploadAll(
    files: File[],
    category: AttachmentCategoryDto,
  ): Promise<string[]> {
    const ids: string[] = [];
    for (const file of files) {
      ids.push((await attachmentService.upload(file, category)).id);
    }
    return ids;
  },
};
