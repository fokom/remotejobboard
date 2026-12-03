const fetchConfig = {"rss_url":"https://weworkremotely.com/categories/remote-programming-jobs.rss"};
const source = {name: "We Work Remotely RSS", url: "https://weworkremotely.com", fetch_method: "rss"};
const cmd = 'python "fetchers/src/scrapers/run_fetch.py" "' + source.name + '" "' + source.url + '" "' + (source.fetch_method || 'scraper') + '" \'' + JSON.stringify(fetchConfig).replace(/'/g, "'\\''") + '\'';
console.log(cmd);