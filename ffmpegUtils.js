const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');

function runFFmpeg(inputFile, outputDir, folder, scale, vBitrate, aBitrate) {
  return new Promise((resolve, reject) => {
    const outPath = path.join(outputDir, folder);
    fs.mkdirSync(outPath, { recursive: true });

    const cmd = `ffmpeg -y -i "${inputFile}" -vf scale=${scale} -c:v libx264 -b:v ${vBitrate} -preset fast -profile:v main -c:a aac -b:a ${aBitrate} -hls_time 6 -hls_list_size 0 -hls_segment_filename "${outPath}/fileSequence%d.ts" "${outPath}/prog_index.m3u8"`;

    console.log('Running:', cmd);
    const p = exec(cmd, { maxBuffer: 1024 * 1024 * 500 }, (err, stdout, stderr) => {
      if (err) {
        console.error('ffmpeg error:', stderr || err);
        return reject(err);
      }
      console.log(`ffmpeg finished for ${folder}`);
      resolve();
    });

    p.stdout?.pipe(process.stdout);
    p.stderr?.pipe(process.stderr);
  });
}

async function generateHLS(inputFile, outputDir) {
  await runFFmpeg(inputFile, outputDir, '360', '640:360', '800k', '96k');
  await runFFmpeg(inputFile, outputDir, '720', '1280:720', '2800k', '128k');
  await runFFmpeg(inputFile, outputDir, '1080', '1920:1080', '5000k', '192k');

  const master = `#EXTM3U
#EXT-X-VERSION:3
#EXT-X-STREAM-INF:BANDWIDTH=952000,RESOLUTION=640x360
360/prog_index.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=3100000,RESOLUTION=1280x720
720/prog_index.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=5350000,RESOLUTION=1920x1080
1080/prog_index.m3u8
`;
  fs.writeFileSync(path.join(outputDir, 'master.m3u8'), master);
}

module.exports = { generateHLS };