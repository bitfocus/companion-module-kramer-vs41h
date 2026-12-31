import assert from 'node:assert/strict'
import { once } from 'node:events'
import net from 'node:net'
import { test } from 'node:test'
import { Switcher } from '../src/switcher.js'

test('sends Protocol 2000 commands', async (t) => {
	const { connect } = net.Socket.prototype
	const server = net.createServer().listen(0, '127.0.0.1')
	await once(server, 'listening')
	// The switcher always uses port 5000
	t.mock.method(net.Socket.prototype, 'connect', function () {
		return connect.call(this, server.address().port, '127.0.0.1')
	})
	const { promise: connected, resolve } = Promise.withResolvers()
	const device = new Switcher({ host: '127.0.0.1' }, { onStatus: (s) => s === 'ok' && resolve(), onLog: () => {} })
	const [socket] = await once(server, 'connection')
	t.after(() => {
		device.destroy()
		socket.destroy()
		server.close()
	})
	await connected
	device.switchVideo(4)
	assert.equal((await once(socket, 'data'))[0].toString('hex'), '018480810a')
	device.setPanelLock(1)
	assert.equal((await once(socket, 'data'))[0].toString('hex'), '1e8180810a')
})
