import { Component } from '@angular/core';
import { Logo } from '@app/shared/components/logo/logo';
import { LanguageSelector } from '@app/shared/components/language-selector/language-selector';
import { ThemeSelector } from '@app/shared/components/theme-selector/theme-selector';
import { UserMenu } from '@app/shared/components/user-menu/user-menu';

@Component({
  imports: [Logo, LanguageSelector, ThemeSelector, UserMenu],
  selector: 'app-header',
  styleUrl: './header.scss',
  templateUrl: './header.html',
})
export class Header {}
