// Optional workaround for networks that refuse Atlas SRV DNS requests.
if(process.env.USE_PUBLIC_DNS==='true')require('node:dns').setServers(['8.8.8.8','1.1.1.1']);
