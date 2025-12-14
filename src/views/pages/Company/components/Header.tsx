import { FC } from 'react'
import HeaderTitle from './HeaderTitle'
import HeaderMain from './HeaderMain'
const Header: FC = () => {
	return (
		<section className='tw-flex tw-flex-col tw-space-y-2 tw-px-6 tw-py-3'>
			<HeaderTitle />
			<HeaderMain />
		</section>
	)
}
export default Header
