import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { AppServices } from '../config/appServices';
import { createNewLoan, listActiveLoans } from '../app/loan-use-cases';

export async function createLoan(
  request: HttpRequest,
  context: InvocationContext
): Promise<HttpResponseInit> {
  try {
    const body = await request.json() as any;
    
    const deviceRepo = await AppServices.getDeviceRepo();
    const loanRepo = await AppServices.getLoanRepo();
    const userRepo = await AppServices.getUserRepo();

    const loan = await createNewLoan(
      { deviceRepo, loanRepo, userRepo },
      {
        id: `loan-${Date.now()}`,
        deviceId: body.deviceId,
        userId: body.userId,
        loanDate: new Date(body.loanDate || Date.now()),
        dueDate: new Date(body.dueDate || Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days default
        conditionAtLoan: body.conditionAtLoan || 'Good condition',
        notes: body.notes
      }
    );
    
    return {
      status: 201,
      jsonBody: loan
    };
  } catch (error: any) {
    context.error('Error creating loan:', error);
    
    if (error.message.includes('not found')) {
      return {
        status: 404,
        jsonBody: { error: error.message }
      };
    }
    
    if (error.message.includes('not available') || 
        error.message.includes('maximum concurrent loans')) {
      return {
        status: 400,
        jsonBody: { error: error.message }
      };
    }
    
    return {
      status: 500,
      jsonBody: { error: 'Internal server error' }
    };
  }
}

export async function getActiveLoans(
  request: HttpRequest,
  context: InvocationContext
): Promise<HttpResponseInit> {
  try {
    const deviceRepo = await AppServices.getDeviceRepo();
    const loanRepo = await AppServices.getLoanRepo();
    const userRepo = await AppServices.getUserRepo();

    const loans = await listActiveLoans({ deviceRepo, loanRepo, userRepo });
    
    return {
      status: 200,
      jsonBody: loans
    };
  } catch (error: any) {
    context.error('Error getting active loans:', error);
    return {
      status: 500,
      jsonBody: { error: 'Internal server error' }
    };
  }
}

// Register functions
app.http('createLoan', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'loans',
  handler: createLoan
});

app.http('getActiveLoans', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'loans/active',
  handler: getActiveLoans
});
