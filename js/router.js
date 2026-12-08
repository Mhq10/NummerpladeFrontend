const router = VueRouter.createRouter({
    history: VueRouter.createWebHashHistory(),
    routes: [
        { path: '/', component: ParkingList },
        { path: '/log', component: ParkingLog },
        { path: '/:pathMatch(.*)*', redirect: '/' }
    ]
});

app.use(router);
