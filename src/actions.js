export function getActions(instance) {
	return {
		switch_video: {
			name: 'Switch Video',
			options: [
				{
					type: 'dropdown',
					id: 'input',
					label: 'Input',
					default: '0',
					choices: [
						{ id: '0', label: 'Mute (Off)' },
						{ id: '1', label: 'Input 1' },
						{ id: '2', label: 'Input 2' },
						{ id: '3', label: 'Input 3' },
						{ id: '4', label: 'Input 4' },
					],
				},
			],
			callback: ({ options }) => instance.device?.switchVideo(Number(options.input)),
		},
		front_panel: {
			name: 'Front Panel',
			options: [
				{
					type: 'dropdown',
					id: 'status',
					label: 'Status',
					default: '0',
					choices: [
						{ id: '0', label: 'Panel Unlocked' },
						{ id: '1', label: 'Panel Locked' },
					],
				},
			],
			callback: ({ options }) => instance.device?.setPanelLock(Number(options.status)),
		},
	}
}
