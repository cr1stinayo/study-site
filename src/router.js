import { createRouter, createWebHashHistory } from 'vue-router'

import HomeView from './views/HomeView.vue'
import CoursesView from './views/CoursesView.vue'
import CourseDetailView from './views/CourseDetailView.vue'
import ChapterView from './views/ChapterView.vue'
import QuizView from './views/QuizView.vue'
import CardsView from './views/CardsView.vue'
import WrongView from './views/WrongView.vue'
import ExamView from './views/ExamView.vue'
import MeView from './views/MeView.vue'

const router = createRouter({
  history: createWebHashHistory(),
  scrollBehavior() {
    return { top: 0 }
  },
  routes: [
    { path: '/mechanics/:no?', component: () => import('./views/MechanicsView.vue'), meta: { hideNav: true } },
    { path: '/', component: HomeView },
    { path: '/courses', component: CoursesView },
    { path: '/c/:courseId', component: CourseDetailView },
    { path: '/c/:courseId/:chapterId', component: ChapterView },
    { path: '/quiz', component: QuizView, meta: { hideNav: true } },
    { path: '/cards', component: CardsView, meta: { hideNav: true } },
    { path: '/wrong', component: WrongView },
    { path: '/exam/:courseId', component: ExamView, meta: { hideNav: true } },
    { path: '/me', component: MeView }
  ]
})

export default router
