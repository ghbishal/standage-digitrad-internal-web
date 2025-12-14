import { Button } from '@standage-jp/digitrad-ui/Control/Buttons/Button'
import React from 'react'
import { Trash2 } from 'react-feather'

const ItemActions = ({ onClickDelete }: { onClickDelete?: () => void }) => {
	return (
		<div className='tw-flex tw-gap-1'>
			<Button
				size='sm'
				color='danger'
				flat
				onClick={
					((e: React.MouseEvent<HTMLButtonElement>) => {
						e.stopPropagation()
						onClickDelete?.()
					}) as unknown as (() => void) & React.MouseEventHandler<HTMLButtonElement>
				}
			>
				<Trash2 size={14} />
			</Button>
		</div>
	)
}

export default ItemActions
