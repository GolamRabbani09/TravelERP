from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from django.http import JsonResponse, HttpResponse

def api_root_view(request):
    if 'text/html' in request.META.get('HTTP_ACCEPT', ''):
        html_content = """
        <!DOCTYPE html>
        <html>
        <head>
            <title>TravelERP — API Backend Status</title>
            <style>
                body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #0f172a; color: #f8fafc; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; }
                .card { background: #1e293b; border: 1px solid #334155; padding: 2.5rem; border-radius: 1.5rem; max-width: 550px; text-align: center; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.5); }
                h1 { color: #38bdf8; margin-top: 0; font-size: 1.8rem; }
                p { color: #94a3b8; font-size: 0.95rem; line-height: 1.6; }
                .btn { display: inline-block; background: #0284c7; color: white; padding: 0.85rem 1.8rem; border-radius: 0.75rem; text-decoration: none; font-weight: 700; font-size: 1rem; margin-top: 1.5rem; transition: background 0.2s; box-shadow: 0 10px 15px -3px rgba(2,132,199,0.3); }
                .btn:hover { background: #0369a1; }
                .endpoints { text-align: left; background: #0f172a; padding: 1rem; border-radius: 0.75rem; margin-top: 1.5rem; font-size: 0.85rem; font-family: monospace; color: #cbd5e1; }
            </style>
        </head>
        <body>
            <div class="card">
                <h1>✈️ TravelERP Backend API</h1>
                <p>Django REST Framework Backend is <strong>Running & Healthy</strong>.</p>
                <p>To view and interact with the <strong>Dashboard UI (React Frontend)</strong>, please open:</p>
                <a href="http://localhost:5173" class="btn">👉 Open Frontend UI (http://localhost:5173)</a>
                <div class="endpoints">
                    <strong>Available Backend Endpoints:</strong><br>
                    • Django Admin: <a href="/admin/" style="color:#38bdf8;">/admin/</a><br>
                    • Analytics API: <code>/api/analytics/owner/</code><br>
                    • Auth API: <code>/api/accounts/auth/login/</code><br>
                    • Packages API: <code>/api/packages/packages/</code><br>
                    • Bookings API: <code>/api/bookings/bookings/</code><br>
                    • Visa API: <code>/api/visa/applications/</code>
                </div>
            </div>
        </body>
        </html>
        """
        return HttpResponse(html_content)

    return JsonResponse({
        'status': 'healthy',
        'message': 'TravelERP Django REST Framework Backend API is running.',
        'frontend_url': 'http://localhost:5173',
        'admin_url': 'http://127.0.0.1:8000/admin/',
        'endpoints': {
            'accounts': '/api/accounts/',
            'crm': '/api/crm/',
            'packages': '/api/packages/',
            'bookings': '/api/bookings/',
            'visa': '/api/visa/',
            'flights': '/api/flights/',
            'accounting': '/api/accounting/',
            'hr': '/api/hr/',
            'suppliers': '/api/suppliers/',
            'analytics': '/api/analytics/',
        }
    })

urlpatterns = [
    path('', api_root_view, name='api_root'),
    path('admin/', admin.site.urls),
    path('api/accounts/', include('apps.accounts.urls')),
    path('api/crm/', include('apps.crm.urls')),
    path('api/packages/', include('apps.packages.urls')),
    path('api/bookings/', include('apps.bookings.urls')),
    path('api/visa/', include('apps.visa_management.urls')),
    path('api/flights/', include('apps.flights.urls')),
    path('api/accounting/', include('apps.accounting.urls')),
    path('api/hr/', include('apps.hr.urls')),
    path('api/suppliers/', include('apps.suppliers.urls')),
    path('api/analytics/', include('apps.analytics.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
