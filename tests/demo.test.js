import test from 'node:test'
import assert from 'node:assert/strict'
import {DemoProvider} from '../api/demo.js'
const demo=new DemoProvider()
const at=m=>demo.snapshot((m-12)*2000)[0]
test('Replay one match minute every two seconds',{timeout:5000},async t=>{assert.equal(at(12).minute,12);assert.equal(at(13).minute,13)})
test('Hide future scorers until their recorded minute',{timeout:5000},async t=>{assert.deepEqual(at(12).events,[]);assert.deepEqual(at(13).score,[1,0])})
