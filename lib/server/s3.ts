import "server-only";
import {
  DeleteObjectsCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

// Bucket and region come from the Amplify Gen 3 S3 integration
const bucket = () => {
  const b = process.env.BUCKET_NAME;
  if (!b) throw new Error("File storage is not connected");
  return b;
};
const s3 = new S3Client({ region: process.env.BUCKET_REGION ?? "us-east-1" });

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

const safeName = (name: string) =>
  name.replace(/[^\w.-]+/g, "-").slice(-80) || "proposal";

export const keyFor = (owner: string, entryId: string, version: number, file: string) =>
  `proposals/${owner}/${entryId}/v${version}-${safeName(file)}`;

// The browser uploads straight to S3 with this short-lived URL
export const uploadUrl = (key: string, contentType: string) =>
  getSignedUrl(
    s3,
    new PutObjectCommand({ Bucket: bucket(), Key: key, ContentType: contentType }),
    { expiresIn: 300 },
  );

export const downloadUrl = (key: string) =>
  getSignedUrl(s3, new GetObjectCommand({ Bucket: bucket(), Key: key }), {
    expiresIn: 300,
  });

export async function deleteKeys(keys: string[]) {
  if (!keys.length) return;
  await s3.send(
    new DeleteObjectsCommand({
      Bucket: bucket(),
      Delete: { Objects: keys.map((Key) => ({ Key })), Quiet: true },
    }),
  );
}
