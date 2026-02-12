export interface UploadPresignedRequest {
  fileName: string;
  fileType: string;
  fileSize: number;
}

export interface UploadPresignedResponse {
  uploadUrl: string;
  s3Key: string;
  expiresIn: number;
}
