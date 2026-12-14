import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'temps' })
export class TempsPipe implements PipeTransform {
  transform(ms: number): string {
    const min = Math.floor(ms / 60000);
    const sec = Math.floor((ms % 60000) / 1000);
    const mil = ms % 1000;
    return `${min}:${String(sec).padStart(2, '0')}.${String(mil).padStart(3, '0')}`;
  }
}