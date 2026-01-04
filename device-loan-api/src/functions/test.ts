import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';

export async function testDevices(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
    return { 
        status: 200, 
        jsonBody: [
            { id: 'test-001', name: 'Test Laptop', status: 'available' },
            { id: 'test-002', name: 'Test Tablet', status: 'available' }
        ]
    };
}

export async function testHealth(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
    return { 
        status: 200, 
        jsonBody: { 
            status: 'healthy',
            message: 'Device Loan API is working!',
            endpoints: [
                '/api/test/devices',
                '/api/health'
            ]
        }
    };
}

// Register test functions
app.http('testDevices', {
    methods: ['GET'],
    authLevel: 'anonymous',
    route: 'test/devices',
    handler: testDevices
});

app.http('testHealth', {
    methods: ['GET'],
    authLevel: 'anonymous',
    route: 'health',
    handler: testHealth
});
