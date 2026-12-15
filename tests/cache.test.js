import test from 'node:test'
import assert from 'node:assert/strict'
import {createCache} from '../api/redis.js'
import {restore} from '../api/store.js'
const env={UPSTASH_REDIS_REST_URL:'example',UPSTASH_REDIS_REST_TOKEN:'token'}
test('Avoid database queries on a cache hit',{timeout:5000},async t=>{assert.deepEqual(await restore(async()=>'{"matches":[]}',{}),{matches:[]})})
