const url = process.argv[2] ?? "https://baked-bites.vercel.app/shop";
const response = await fetch(url, { redirect: "follow" });
const html = await response.text();
console.log("status", response.status, "final", response.url);
const names = [...html.matchAll(/<h3[^>]*>([^<]+)<\/h3>/g)].map((match) =>
  match[1]
);
console.log(
  JSON.stringify(
    {
      h3: names,
      featuredPills: (html.match(/Featured/g) ?? []).length,
    },
    null,
    2
  )
);
