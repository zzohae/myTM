import net from "node:net";

const port = Number(process.env.PORT || 3000);

function isPortFree(checkPort) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.once("error", () => resolve(false));
    server.once("listening", () => {
      server.close();
      resolve(true);
    });
    server.listen(checkPort, "127.0.0.1");
  });
}

const free = await isPortFree(port);

if (!free) {
  console.error("");
  console.error("  dev 서버가 실행 중입니다 (포트 " + port + ").");
  console.error("  npm run build 전에 dev를 종료(Ctrl+C)해 주세요.");
  console.error("  dev와 build를 동시에 실행하면 .next가 깨져 Internal Server Error가 납니다.");
  console.error("");
  process.exit(1);
}
