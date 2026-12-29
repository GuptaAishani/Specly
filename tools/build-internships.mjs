// Rebuilds internships-more.json, the saved copy the tracker shows before the live lists arrive.
// Usage: node tools/build-internships.mjs FOLDER   (FOLDER holds clones of the lists, named like their repositories)
import {readFileSync,writeFileSync} from 'node:fs';import {join as path} from 'node:path';
import {FEEDS} from '../majors.js';
const dir=process.argv[2],feeds={};for(const[k,url,read]of FEEDS){const[,,,,repo,,...f]=url.split('/');feeds[k]=read(JSON.parse(readFileSync(path(dir,repo,...f),'utf8')));console.log(k,feeds[k].length)}
writeFileSync(new URL('../internships-more.json',import.meta.url),JSON.stringify({source:'coawp.com, Dougal Paw (dougalpaw.com), wiks-sq/europe-tech-internships-2027',license:'CC BY 4.0',updated:new Date().toLocaleDateString('en-CA',{timeZone:'America/Chicago'}),feeds}));
