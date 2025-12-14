import { TLocalizedArticle } from '@/models/articles'
import { create } from 'zustand'

interface ArticleState {
	selectedArticle: TLocalizedArticle | null
	setSelectedArticle: (article: TLocalizedArticle | null) => void
}

export const useArticleStore = create<ArticleState>(set => ({
	selectedArticle: null,
	setSelectedArticle: article => set({ selectedArticle: article })
}))
