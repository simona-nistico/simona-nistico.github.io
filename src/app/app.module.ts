import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { GtagModule } from 'angular-gtag';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { HomeComponentComponent } from './pages/home-component/home-component.component';
import { NavbarComponent } from './components/navbar/navbar.component';
import { PublicationsComponent } from './pages/publications/publications.component';
import { SortByYearPipe } from './sort-by-year.pipe';
import { ResearchComponent } from './pages/research/research.component';
import { AccservicesComponent } from './pages/accservices/accservices.component';
import { TeachingComponent } from './pages/teaching/teaching.component';
import { LinkButtonComponent } from './components/link-button/link-button.component';
import { AnalyticsComponent } from './components/analytics/analytics.component';

@NgModule({
  declarations: [
    AppComponent,
    HomeComponentComponent,
    NavbarComponent,
    PublicationsComponent,
    SortByYearPipe,
    ResearchComponent,
    AccservicesComponent,
    TeachingComponent,
    LinkButtonComponent,
    AnalyticsComponent,
  ],
  imports: [
    BrowserModule,
    GtagModule.forRoot({ trackingId: 'G-R85RE5P8HN', trackPageviews: true }),
    AppRoutingModule,
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
