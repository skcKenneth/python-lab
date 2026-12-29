import {searchRows} from '../catalog.mjs'
import {createHash} from 'node:crypto'
export function getStaticPaths(){return [0,1].map(i=>({params:{preview:(i?'':'zh/')+'search/preview'},props:{i}}))}
export function GET({props:{i}}){
 const rows=searchRows(i)
 return Response.json({schema:1,site:'python-lab',lang:i?'en':'zh',rows,revision:createHash('sha256').update(JSON.stringify(rows)).digest('hex').slice(0,12)})
}
