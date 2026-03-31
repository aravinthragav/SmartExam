import { describe, it, expect, vi, beforeEach } from 'vitest'
import { apiRequest, api } from '../lib/api'

describe('api.ts', () => {
    beforeEach(() => {
        vi.clearAllMocks()
        window.localStorage.clear()
    })

    it('should set Authorization header if token exists', async () => {
        window.localStorage.setItem('token', 'test-jwt-token')
        
        const mockData = { success: true }
        global.fetch = vi.fn().mockResolvedValue({
            ok: true,
            json: async () => mockData
        })

        await apiRequest('/test-endpoint')

        expect(global.fetch).toHaveBeenCalledWith(
            expect.stringContaining('/test-endpoint'),
            expect.objectContaining({
                headers: expect.objectContaining({
                    'Authorization': 'Bearer test-jwt-token'
                })
            })
        )
    })

    it('should NOT set Content-Type for FormData objects', async () => {
        const formData = new FormData()
        formData.append('file', new Blob(['test'], { type: 'text/plain' }), 'test.txt')

        global.fetch = vi.fn().mockResolvedValue({
            ok: true,
            json: async () => ({})
        })

        await api.post('/upload', formData)

        const callArgs = (global.fetch as any).mock.calls[0]
        const headers = callArgs[1].headers

        expect(headers['Content-Type']).toBeUndefined()
    })

    it('should throw error for non-ok responses', async () => {
        global.fetch = vi.fn().mockResolvedValue({
            ok: false,
            status: 401,
            json: async () => ({ detail: 'Unauthorized' })
        })

        await expect(apiRequest('/protected')).rejects.toThrow('Unauthorized')
    })
})
