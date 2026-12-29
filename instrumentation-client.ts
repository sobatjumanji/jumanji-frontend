import { initBotId } from 'botid/client/core'

initBotId({
  protect: [
    { path: '/api/photo-portal/access', method: 'POST' },
    { path: '/api/photo-portal/admin-access', method: 'POST' },
    { path: '/api/merchandise/orders', method: 'POST' },
    { path: '/api/merchandise/admin', method: 'POST' },
    { path: '/api/momen/login', method: 'POST' },
    { path: '/api/momen/upload', method: 'POST' },
    { path: '/api/momen/like', method: 'POST' },
    { path: '/api/momen/admin', method: 'POST' },
  ],
})
