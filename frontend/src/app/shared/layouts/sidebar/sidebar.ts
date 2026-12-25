import { Component } from '@angular/core';
import { ModuleSelector } from '@app/shared/components/module-selector/module-selector';
import { SidebarMenu } from './sidebar-menu/sidebar-menu';

@Component({
  imports: [ModuleSelector, SidebarMenu],
  selector: 'app-sidebar',
  styleUrl: './sidebar.scss',
  templateUrl: './sidebar.html',
})
export class Sidebar {}
