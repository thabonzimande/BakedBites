const url = process.argv[2];
const response = await fetch(url);
const html = await response.text();
const images = [...html.matchAll(/<img[^>]+>/g)].map((match) => match[0]);
const srcs = images
  .map((tag) => {
    const src = tag.match(/\ssrc="([^"]+)"/);
    const alt = tag.match(/\salt="([^"]*)"/);
    return {
      alt: alt ? alt[1] : "",
      src: src ? src[1] : "",
    };
  })
  .filter((image) => image.alt.length > 0);
console.log(JSON.stringify(srcs, null, 2));
