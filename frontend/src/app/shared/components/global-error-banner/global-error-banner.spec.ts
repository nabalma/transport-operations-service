import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { firstValueFrom } from 'rxjs';

import { GlobalErrorBanner } from './global-error-banner';
import { GlobalErrorService } from '@app/core/global-error/global-error.service';
import { HTTP_ERRORS } from '@app/core/constants/http-errors';
import { httpErrorInterceptor } from '@app/core/interceptors/http-error-interceptor';

describe('GlobalErrorBanner', () => {
  let component: GlobalErrorBanner;
  let fixture: ComponentFixture<GlobalErrorBanner>;
  let globalErrorService: GlobalErrorService;
  let httpTesting: HttpTestingController;
  let translate: TranslateService;
  let element: HTMLElement;

  // Afficher une erreur serveur pour préparer les tests.
  function showServerError(): void {
    globalErrorService.showError(HTTP_ERRORS.SERVER_ERROR);
    fixture.detectChanges();
  }

  // Récupérer le bouton d'actualisation.
  function getRefreshButton(): HTMLButtonElement {
    const button = element.querySelector<HTMLButtonElement>('.refresh-button');

    if (!button) {
      throw new Error('Bouton Actualiser introuvable');
    }

    return button;
  }

  // Préparer l'environnement avant chaque test.
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GlobalErrorBanner],
      providers: [
        provideTranslateService(),
        provideHttpClient(withInterceptors([httpErrorInterceptor])),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    globalErrorService = TestBed.inject(GlobalErrorService);
    httpTesting = TestBed.inject(HttpTestingController);
    translate = TestBed.inject(TranslateService);

    // Fournir les traductions françaises.
    translate.setTranslation('fr', {
      common: {
        refresh: 'Actualiser',
        errors: {
          network: 'Erreur réseau',
          server: 'Serveur indisponible',
        },
      },
    });

    // Fournir les traductions anglaises.
    translate.setTranslation('en', {
      common: {
        refresh: 'Refresh',
        errors: {
          network: 'Network error',
          server: 'Server unavailable',
        },
      },
    });

    await firstValueFrom(translate.use('fr'));

    fixture = TestBed.createComponent(GlobalErrorBanner);
    component = fixture.componentInstance;
    element = fixture.nativeElement;

    fixture.detectChanges();
  });

  // Vérifier qu'aucune requête inattendue ne reste en attente.
  afterEach(() => {
    httpTesting.verify();
  });

  // ====================
  // AFFICHAGE DU BANDEAU
  // ====================

  // Vérifier la création du composant.
  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  // Masquer le bandeau lorsqu'aucune erreur n'existe.
  it('should hide the banner when there is no error', () => {
    expect(element.querySelector('.global-error-banner')).toBeNull();
  });

  // Afficher une erreur réseau.
  it('should display a network error', () => {
    globalErrorService.showError(HTTP_ERRORS.NETWORK_ERROR);
    fixture.detectChanges();

    expect(element.textContent).toContain('Erreur réseau');
  });

  // Afficher une erreur serveur.
  it('should display a server error', () => {
    showServerError();

    expect(element.textContent).toContain('Serveur indisponible');
  });

  // Vérifier la présence du rôle destiné aux lecteurs d'écran.
  it('should display an accessible alert', () => {
    showServerError();

    expect(element.querySelector('[role="alert"]')).toBeTruthy();
  });

  // Masquer le bandeau lorsque l'erreur est effacée.
  it('should hide the banner when the error is cleared', () => {
    showServerError();

    globalErrorService.clearError();
    fixture.detectChanges();

    expect(element.querySelector('.global-error-banner')).toBeNull();
  });

  // ====================
  // TRADUCTION
  // ====================

  // Afficher le message et le bouton en français.
  it('should display the banner in French', () => {
    showServerError();

    expect(element.textContent).toContain('Serveur indisponible');
    expect(getRefreshButton().textContent).toContain('Actualiser');
  });

  // Actualiser la traduction lors du changement de langue.
  it('should update the banner when switching to English', async () => {
    showServerError();

    await firstValueFrom(translate.use('en'));
    fixture.detectChanges();

    expect(element.textContent).toContain('Server unavailable');
    expect(getRefreshButton().textContent).toContain('Refresh');
  });

  // ====================
  // BOUTON ACTUALISER
  // ====================

  // Afficher le bouton lorsqu'une erreur est présente.
  it('should display the refresh button', () => {
    showServerError();

    expect(getRefreshButton().disabled).toBe(false);
  });

  // Vérifier que le bouton interroge la route de session.
  it('should request the current session when refreshing', () => {
    showServerError();

    getRefreshButton().click();

    const request = httpTesting.expectOne('/api/auth/me/');

    expect(request.request.method).toBe('GET');

    request.flush(null, {
      status: 200,
      statusText: 'OK',
    });
  });

  // Désactiver le bouton pendant la requête.
  it('should disable the button while refreshing', () => {
    showServerError();

    getRefreshButton().click();
    fixture.detectChanges();

    expect(getRefreshButton().disabled).toBe(true);

    httpTesting.expectOne('/api/auth/me/').flush(null);
  });

  // Faire tourner l'icône pendant la requête.
  it('should animate the icon while refreshing', () => {
    showServerError();

    getRefreshButton().click();
    fixture.detectChanges();

    expect(element.querySelector('.refresh-button svg.spinning')).toBeTruthy();

    httpTesting.expectOne('/api/auth/me/').flush(null);
  });

  // Empêcher plusieurs requêtes lors de clics successifs.
  it('should prevent multiple simultaneous refresh requests', () => {
    showServerError();

    const button = getRefreshButton();

    button.click();
    button.click();

    const requests = httpTesting.match('/api/auth/me/');

    expect(requests.length).toBe(1);

    requests[0].flush(null);
  });

  // ====================
  // RÉTABLISSEMENT DU SERVEUR
  // ====================

  // Masquer le bandeau lorsque le serveur répond correctement.
  it('should hide the banner after a successful refresh', () => {
    showServerError();

    getRefreshButton().click();

    httpTesting.expectOne('/api/auth/me/').flush(null, {
      status: 200,
      statusText: 'OK',
    });

    fixture.detectChanges();

    expect(globalErrorService.error()).toBeNull();
    expect(element.querySelector('.global-error-banner')).toBeNull();
  });

  // Conserver le bandeau lorsque le serveur reste indisponible.
  it('should keep the banner visible when the server remains unavailable', () => {
    showServerError();

    getRefreshButton().click();

    httpTesting.expectOne('/api/auth/me/').flush(
      {},
      {
        status: 502,
        statusText: 'Bad Gateway',
      },
    );

    fixture.detectChanges();

    expect(globalErrorService.error()).toBe(HTTP_ERRORS.SERVER_ERROR);
    expect(element.querySelector('.global-error-banner')).toBeTruthy();
  });

  // Réactiver le bouton et arrêter l'animation après un échec.
  it('should enable the button and stop animation after a failed refresh', () => {
    showServerError();

    getRefreshButton().click();
    fixture.detectChanges();

    httpTesting.expectOne('/api/auth/me/').flush(
      {},
      {
        status: 503,
        statusText: 'Service Unavailable',
      },
    );

    fixture.detectChanges();

    expect(getRefreshButton().disabled).toBe(false);
    expect(element.querySelector('.refresh-button svg.spinning')).toBeNull();
  });

  // Afficher une erreur réseau si la connexion est interrompue.
  it('should display a network error when refresh fails offline', () => {
    showServerError();

    getRefreshButton().click();

    httpTesting.expectOne('/api/auth/me/').error(new ProgressEvent('error'));

    fixture.detectChanges();

    expect(globalErrorService.error()).toBe(HTTP_ERRORS.NETWORK_ERROR);
    expect(element.textContent).toContain('Erreur réseau');
  });
});
