import { CommonModule } from '@angular/common';
import { Component, OnDestroy } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../../shared/services/api.service';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: { transcript: string };
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

@Component({
  selector: 'app-searchbar',
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink],
  templateUrl: './searchbar.component.html',
  styleUrl: './searchbar.component.css',
})
export class SearchbarComponent implements OnDestroy {
  form: FormGroup;
  readonly isVoiceSearchSupported = this.getSpeechRecognitionConstructor() !== null;
  isListening = false;
  voiceSearchError = '';
  private recognition?: SpeechRecognitionLike;

  constructor(
    private readonly router: Router,
    private api: ApiService<any>,
    private fb: FormBuilder
  ) {
    this.form = this.fb.group({
      query: [''],
      category: [''],
    });
  }

  createAnnouncement() {
    this.router.navigate(['/annonces/publier']);
  }

  goToMyAnnouncements() {
    this.router.navigate(['profile/announcements']);
  }

  onSubmit() {
    const { category, query } = this.form.getRawValue();
    this.router.navigate(['announcements', category], {
      queryParams: { q: query },
    });
  }

  toggleVoiceSearch(): void {
    if (this.isListening) {
      this.recognition?.stop();
      return;
    }

    const SpeechRecognition = this.getSpeechRecognitionConstructor();
    if (!SpeechRecognition) {
      this.voiceSearchError = 'La recherche vocale n’est pas prise en charge par ce navigateur.';
      return;
    }

    this.voiceSearchError = '';
    this.recognition = new SpeechRecognition();
    this.recognition.lang = 'fr-FR';
    this.recognition.continuous = false;
    this.recognition.interimResults = false;

    this.recognition.onresult = (event) => {
      const result = event.results[event.resultIndex];
      const transcript = result?.[0]?.transcript.trim();

      if (!transcript || !result.isFinal) {
        return;
      }

      this.form.patchValue({ query: transcript });
      this.onSubmit();
    };

    this.recognition.onerror = (event) => {
      this.voiceSearchError = this.getVoiceSearchError(event.error);
    };

    this.recognition.onend = () => {
      this.isListening = false;
    };

    try {
      this.recognition.start();
      this.isListening = true;
    } catch {
      this.voiceSearchError = 'Impossible de démarrer la recherche vocale.';
      this.isListening = false;
    }
  }

  ngOnDestroy(): void {
    this.recognition?.stop();
  }

  private getSpeechRecognitionConstructor(): SpeechRecognitionConstructor | null {
    if (typeof window === 'undefined') {
      return null;
    }

    const browserWindow = window as typeof window & {
      SpeechRecognition?: SpeechRecognitionConstructor;
      webkitSpeechRecognition?: SpeechRecognitionConstructor;
    };

    return browserWindow.SpeechRecognition ?? browserWindow.webkitSpeechRecognition ?? null;
  }

  private getVoiceSearchError(error: string): string {
    if (error === 'not-allowed' || error === 'service-not-allowed') {
      return 'Autorisez l’accès au microphone pour utiliser la recherche vocale.';
    }

    if (error === 'no-speech') {
      return 'Aucune voix détectée. Réessayez en parlant plus près du microphone.';
    }

    return 'La recherche vocale a rencontré un problème. Réessayez.';
  }
}
