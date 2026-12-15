import test from 'node:test'
import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {handler} from '../api/http.js'
import {attach} from '../api/stream.js'
import {once} from 'node:events'
async function start(t){
const get=mode=>({mode})
const server=createServer(handler(get))
const send=attach(server,get)
server.listen(0,'127.0.0.1')
await once(server,'listening')
t.after(()=>server.close())
return {url:'http://127.0.0.1:'+server.address().port,send}
}
test('Probe health without external credentials',{timeout:5000},async t=>{const {url}=await start(t);assert.equal((await (await fetch(url+'/health')).json()).status,'ok')})
test('Reject requests from unknown browser origins',{timeout:5000},async t=>{const {url}=await start(t);assert.equal((await fetch(url+'/matches',{headers:{origin:'https://wrong.example'}})).status,403)})
