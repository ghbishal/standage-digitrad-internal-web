import AxiosWrapper from '@/configs/axiosClient'

const { REACT_APP_FILE_BACKEND_URL } = import.meta.env

export const getFileUploadAxios = () => new AxiosWrapper(REACT_APP_FILE_BACKEND_URL).getAxiosInstance()
