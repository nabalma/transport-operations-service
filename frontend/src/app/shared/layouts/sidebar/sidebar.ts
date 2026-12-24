import { Component } from '@angular/core';
import { ModuleSelector } from '@app/shared/components/module-selector/module-selector';

@Component({
  imports: [ModuleSelector],
  selector: 'app-sidebar',
  styleUrl: './sidebar.scss',
  templateUrl: './sidebar.html',
})
export class Sidebar {}
