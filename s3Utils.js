// s3Utils.js - uses AWS SDK v3
const fs = require('fs');
const path = require('path');
const { S3Client, PutObjectCommand, GetObjectCommand, ListObjectsV2Command } = require('@aws-sdk/client-s3');
const { pipeline } = require('stream/promises');
const { AWS_REGION, S3_BUCKET } = require('./config');

const s3 = new S3Client({ region: AWS_REGION });

async function uploadFileToS3(bucket = S3_BUCKET, localPath, key) {
  const fileStream = fs.createReadStream(localPath);
  await s3.send(new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    Body: fileStream,
    ACL: 'public-read'
  }));
}

async function downloadFromS3(bucket = S3_BUCKET, key, localPath) {
  const res = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
  await pipeline(res.Body, fs.createWriteStream(localPath));
}

async function uploadDirectoryToS3(bucket = S3_BUCKET, localDir, s3Prefix) {
  async function walk(dir, prefix = '') {
    const entries = await fs.promises.readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      const key = (s3Prefix + (prefix ? '/' + prefix : '') + '/' + entry.name).replace(/\/+/g, '/').replace(/^\//,'');
      if (entry.isDirectory()) {
        await walk(full, prefix ? `${prefix}/${entry.name}` : entry.name);
      } else if (entry.isFile()) {
        await uploadFileToS3(bucket, full, key);
      }
    }
  }
  await walk(localDir);
}

async function listFolders(bucket = S3_BUCKET, prefix = '') {
  const params = { Bucket: bucket, Delimiter: '/', Prefix: prefix };
  const out = await s3.send(new ListObjectsV2Command(params));
  const prefixes = (out.CommonPrefixes || []).map(p => p.Prefix);
  return prefixes;
}

module.exports = { uploadFileToS3, downloadFromS3, uploadDirectoryToS3, listFolders };