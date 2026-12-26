import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  imports: [TranslatePipe],
  selector: 'app-vehicle-documents',
  styleUrl: './vehicle-documents.scss',
  templateUrl: './vehicle-documents.html',
})
export class VehicleDocuments {}
