import test from 'node:test'
import assert from 'node:assert/strict'
import {normalize} from '../api/normalize.js'
const fixture={id:1,homeTeam:{name:'A'},awayTeam:{name:'B'},competition:{name:'Cup'},score:{fullTime:{home:null,away:null}}}
test('Preserve null scores before kickoff',{timeout:5000},async t=>{const game=normalize({...fixture,status:'TIMED'});assert.equal(game.status,'Upcoming');assert.deepEqual(game.score,[null,null])})
