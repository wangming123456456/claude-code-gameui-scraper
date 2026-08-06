const WebSocket = globalThis.WebSocket;

const WS_URL = 'ws://localhost:9222/devtools/page/C325914351925E1844E0A09C16F9EC73';

function send(ws, method, params = {}) {
  const id = Math.floor(Math.random() * 100000);
  const msg = JSON.stringify({ id, method, params });
  ws.send(msg);
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('timeout')), 30000);
    const handler = (event) => {
      const response = JSON.parse(event.data.toString());
      if (response.id === id) {
        clearTimeout(timeout);
        ws.removeEventListener('message', handler);
        resolve(response);
      }
    };
    ws.addEventListener('message', handler);
  });
}

async function main() {
  const ws = new WebSocket(WS_URL);

  await new Promise((resolve) => ws.addEventListener('open', resolve, { once: true }));
  console.log('Connected');

  // Enable Runtime
  await send(ws, 'Runtime.enable');
  console.log('Runtime enabled');

  // Step 1: Scroll to load all images
  const scrollJs = `
    (function() {
      return new Promise(function(resolve) {
        var totalHeight = 0;
        var count = 0;
        var scrollStep = function() {
          window.scrollTo(0, document.body.scrollHeight);
          count++;
          setTimeout(function() {
            var newHeight = document.body.scrollHeight;
            if (newHeight > totalHeight && count < 10) {
              totalHeight = newHeight;
              scrollStep();
            } else {
              resolve('scrolled ' + count + ' times, finalHeight: ' + newHeight);
            }
          }, 2000);
        };
        scrollStep();
      });
    })()
  `;
  const scrollResult = await send(ws, 'Runtime.evaluate', {
    expression: scrollJs,
    awaitPromise: true,
    returnByValue: true,
  });
  console.log('Scroll:', scrollResult.result?.result?.value || JSON.stringify(scrollResult).slice(0, 200));

  // Wait a bit more for images to load
  await new Promise(r => setTimeout(r, 3000));

  // Step 2: Extract all imgv IDs
  // Debug: get game name + extract image IDs
  const debugJs = `
    (function() {
      var title = document.title || '';
      var h1 = document.querySelector('h1');
      var name = h1 ? h1.textContent.trim() : title.replace(' - GameUI.net', '').trim();
      var links = [];
      var seen = {};
      document.querySelectorAll('a[href*="/images/"]').forEach(function(a) {
        var match = a.href.match(/images\\/(\\d+)/);
        if (match && !seen[match[1]]) {
          seen[match[1]] = true;
          links.push({id: match[1], url: 'https://img.gameui.net/' + match[1] + '.webp'});
        }
      });
      return JSON.stringify({ gameName: name, total: links.length, links: links });
    })()
  `;
  const debugResult = await send(ws, 'Runtime.evaluate', {
    expression: debugJs,
    returnByValue: true,
  });
  const data = JSON.parse(debugResult.result.result.value);
  console.log('Game:', data.gameName);
  console.log('Total images:', data.total);

  // Output for download
  console.log('\n---OUTPUT---');
  console.log(JSON.stringify(data));

  ws.close();
}

main().catch(e => { console.error(e.message); process.exit(1); });
