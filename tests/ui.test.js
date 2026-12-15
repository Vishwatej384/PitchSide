import test from 'node:test'
import assert from 'node:assert/strict'
import {changes} from '../web/src/goals.js'
import {filter} from '../web/src/filter.js'
const game={id:'x',cycle:1,home:'France',away:'Argentina',competition:'Cup',score:[1,0],status:'Live'}
test('Skip notifications on first load and reconnect duplicates',{timeout:5000},async t=>{assert.deepEqual(changes([],[game]),[]);assert.deepEqual(changes([game],[game]),[])})
