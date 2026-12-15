import {WebSocketServer} from 'ws'
import {allowed} from './origin.js'
export function attach(server,get){
const sockets=new WebSocketServer({server,path:'/live',maxPayload:1024,verifyClient:({origin})=>allowed(origin)})
sockets.on('connection',(socket,req)=>{
socket.on('error',()=>socket.terminate())
socket.mode=new URL(req.url,'http://api').searchParams.get('mode')==='real'?'real':'demo'
socket.send(JSON.stringify(get(socket.mode)))
})
return (mode,data)=>{
const frame=JSON.stringify(data)
for(const client of sockets.clients)if(client.mode===mode&&client.readyState===1){
if(client.bufferedAmount>65536)client.terminate()
else client.send(frame)
}
}
}
