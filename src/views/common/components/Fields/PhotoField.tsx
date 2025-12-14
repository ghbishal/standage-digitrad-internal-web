import { getCroppedImg } from '@/utilities'
import { Button } from '@standage-jp/digitrad-ui/Control/Buttons/Button'
import Dialog from '@standage-jp/digitrad-ui/Atoms/Dialog'
import Input from '@standage-jp/digitrad-ui/Atoms/Input'
import UserCircle from '@standage-jp/digitrad-ui/Atoms/Icons/UserCircle'
import classNames from 'classnames'
import React, { ChangeEvent, useCallback, useState } from 'react'
import Cropper, { Area } from 'react-easy-crop'
import { Camera } from 'react-feather'
import { FieldValues, useController } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { FieldProps } from './type'
interface IPhotoFieldProps<T extends FieldValues> extends React.ComponentProps<'div'>, FieldProps<T> {
	isHiddenContent?: boolean
}

function readFile(file: Blob) {
	return new Promise(resolve => {
		const reader = new FileReader()
		reader.addEventListener('load', () => resolve(reader.result), false)
		reader.readAsDataURL(file)
	})
}

export const PhotoField = <T extends FieldValues>(props: IPhotoFieldProps<T>) => {
	const { name, control, isHiddenContent = false, className } = props
	const { t } = useTranslation()
	const [isOpenModal, setIsOpenModal] = useState(false)
	const [selectedFile, setSelectedFile] = useState<string>('')
	const [crop, setCrop] = useState({ x: 0, y: 0 })
	const [rotation, setRotation] = useState<number>(0)
	const [zoom, setZoom] = useState<number>(1)
	const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area>()
	const [croppedImage, setCroppedImage] = useState<string>()

	const { field } = useController({ name, control })

	const onCropComplete = useCallback((croppedArea: Area, croppedAreaPixels: Area) => {
		setCroppedAreaPixels(croppedAreaPixels)
	}, [])

	const onFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const files = (e.target as HTMLInputElement)?.files

		if (files && files.length > 0) {
			const file = files[0]
			const imageDataUrl = await readFile(file)

			setSelectedFile(imageDataUrl as string)
			setIsOpenModal(true)
		}
	}

	const showCroppedImage = useCallback(async () => {
		try {
			if (croppedAreaPixels) {
				const { file, url }: { file: Blob; url: string } = await getCroppedImg(
					selectedFile,
					croppedAreaPixels,
					rotation
				)
				field.onChange(file, { shouldDirty: true })
				setIsOpenModal(false)
				setCroppedImage(url)
			}
		} catch (e) {
			console.error(e)
		}
	}, [croppedAreaPixels, selectedFile, rotation, field])

	const handleChangeRotation = (e: React.ChangeEvent<HTMLInputElement>) => {
		setRotation(Number(e.target?.value))
	}
	const handleChangeZoom = (e: ChangeEvent<HTMLInputElement>) => {
		setZoom(Number(e.target.value))
	}

	return (
		<>
			<div
				className={classNames('tw-flex tw-items-center tw-justify-center', className, { 'tw-hidden': isHiddenContent })}
			>
				<div
					className='form-avatar tw-relative tw-flex tw-h-40 tw-w-40 tw-flex-col tw-items-center tw-justify-center tw-overflow-hidden tw-rounded-[6.25rem] tw-border-[1px]'
					style={{
						background: 'repeating-conic-gradient(hsla(0,0%,100%,.7) 0 25%,rgba(108,124,147,.08) 0 50%) 50%/8px 8px'
					}}
				>
					{croppedImage ? (
						<>
							<img src={croppedImage} className='tw-h-40 tw-w-40 tw-rounded-full ' alt='avatar' />
						</>
					) : (
						<>
							<UserCircle size={64} color='#0D172633' />
							<h6 className='tw-text-sm tw-text-positive-weak'>{t('Upload Profile Picture')}</h6>
						</>
					)}{' '}
					<label
						htmlFor={`img-input-${name}`}
						className='tw-absolute tw-bottom-0 tw-left-0 tw-right-0 tw-flex  tw-h-6 tw-cursor-pointer tw-flex-col tw-items-center tw-justify-center tw-py-1 tw-text-negative-strong'
						style={{ backgroundColor: 'rgba(0, 0, 0, 0.1)' }}
					>
						<Camera size={16} />
					</label>
				</div>

				<Input accept='image/*' className='tw-hidden' id={`img-input-${name}`} type='file' onChange={onFileChange} />
			</div>
			<Dialog className='!tw-w-[25rem] tw-p-2.5' isOpen={isOpenModal}>
				<div>
					<div className='crop-container tw-relative tw-h-[12rem] tw-w-full tw-bg-negative-strong'>
						<Cropper
							image={selectedFile ?? ''}
							crop={crop}
							rotation={rotation}
							zoom={zoom}
							aspect={3 / 3}
							onCropChange={setCrop}
							onCropComplete={onCropComplete}
							onZoomChange={setZoom}
							onRotationChange={setRotation}
						/>
					</div>
					<div className='tw-p-4'>
						<div>
							<p>Zoom</p>
							<Input
								className='tw-p-0 !tw-shadow-[transparent]'
								type='range'
								value={zoom}
								min={1}
								max={3}
								step={0.1}
								// aria-labelledby={t('register_compunknown.register_compunknown.zoom')}
								onChange={handleChangeZoom}
							/>
						</div>
						<div>
							<p>Rotation</p>
							<Input
								className='tw-p-0 !tw-shadow-[transparent]'
								type='range'
								value={rotation}
								min={0}
								max={360}
								step={1}
								// aria-labelledby={t('register_compunknown.register_compunknown.rotation')}
								onChange={handleChangeRotation}
							/>
						</div>
						<Button className='tw-w-full' color='primary' onClick={showCroppedImage}>
							Save
						</Button>
					</div>
				</div>
			</Dialog>
		</>
	)
}
