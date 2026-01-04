import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';

export async function workingDevices(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
    return { 
        status: 200, 
        jsonBody: [
            { id: 'working-001', name: 'Working Laptop', type: 'laptop', status: 'available' },
            { id: 'working-002', name: 'Working Tablet', type: 'tablet', status: 'available' }
        ]
    };
}

export async function apiHealth(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
    return { 
        status: 200, 
        jsonBody: { 
            status: 'healthy',
            service: 'Device Loan API',
            version: '1.0.0',
            timestamp: new Date().toISOString()
        }
    };
}

// Register functions
app.http('workingDevices', {
    methods: ['GET'],
    authLevel: 'anonymous',
    route: 'api/working/devices',
    handler: workingDevices
});

app.http('apiHealth', {
    methods: ['GET'],
    authLevel: 'anonymous',
    route: 'api/working/health',
    handler: apiHealth
});
