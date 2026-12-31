import { InstanceStatus, TCPHelper } from '@companion-module/base'

const PORT = 5000

// Protocol 2000: https://kramerav.com/downloads/protocols/protocol_2000_rev0_51.pdf
const SWITCH_VIDEO = 1
const FRONT_PANEL = 30
export class Switcher {
	#tcp
	#events

	/**
	 * @param {{ host: string }} options
	 * @param {{ onStatus: Function, onLog: Function }} events
	 */
	constructor({ host }, events) {
		this.#events = events
		if (!host) {
			events.onStatus(InstanceStatus.BadConfig, 'Enter the address of the switcher')
			return
		}
		events.onStatus(InstanceStatus.Connecting)
		this.#tcp = new TCPHelper(host, PORT)
		this.#tcp.on('status_change', (status, message) => events.onStatus(status, message))
		this.#tcp.on('error', (err) => events.onStatus(InstanceStatus.ConnectionFailure, err.message))
	}

	destroy() {
		this.#tcp?.destroy()
	}

	/** @param {number} input 0 turns the output off */
	switchVideo(input) {
		this.#send(SWITCH_VIDEO, input)
	}

	setPanelLock(locked) {
		this.#send(FRONT_PANEL, locked)
	}

	#send(instruction, parameter) {
		if (!this.#tcp?.isConnected) {
			this.#events.onLog('warn', 'Not connected, so the command was not sent')
			return
		}
		// All bytes after the instruction have their highest bit set
		const command = Buffer.from([instruction, 0x80 + parameter, 0x80, 0x81, 0x0a])
		this.#tcp.sendAsync(command).catch((err) => this.#events.onLog('warn', `Sending failed: ${err.message}`))
	}
}
