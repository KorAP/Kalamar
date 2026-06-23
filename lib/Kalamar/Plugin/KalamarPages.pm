package Kalamar::Plugin::KalamarPages;
use Mojo::Base 'Mojolicious::Plugin';
use Mojo::JSON qw/decode_json true false/;
use Mojo::ByteStream 'b';
use Mojo::DOM;
use Mojo::Util qw/xml_escape deprecated/;

our $navi = {};

# TODO:
#   Add documentation plugin to programmatically
#   create documentation navigation as a content_block
#   so custom routes to custom templates can easily
#   be configured
sub register {
  my ($plugin, $mojo) = @_;

  # Documentation link with opener support.
  # On non-doc pages, JavaScript will open these in the tutorial frame.
  $mojo->helper(
    embedded_link_to => sub {
      my $c = shift;

      # The embedded link now expects at least 3 parameters:
      #   - The realm, which is identical to the named route
      #   - The title of the link
      #   - An optional scope, which is a first level path for navigation
      #   - The page to link to (accepting a fragment)
      my $realm = shift;
      my $title = shift;
      my $page = pop;
      my $scope = shift;

      ($page, my $fragment) = split '#', $page;

      my $url = $c->url_with($realm, page => $page, scope => $scope);
      my $p = $url->query;

      # Remove oauth-specific parameters
      # (Maybe only allowing specific parameters is better though)
      $p->remove('client_id')
        ->remove('client_secret')
        ->remove('state')
        ->remove('scope')
        ->remove('redirect_uri');
      $url->fragment($fragment) if $fragment;
      $url->path->canonicalize;

      return $c->link_to(
        $title,
        $url,
        class => 'embedded-link'
      );
    }
  );

  # Link to an external page
  $mojo->helper(
    ext_link_to => sub {
      my $c = shift;
      return $c->link_to(@_, target => '_top');
    }
  );

  # Page alert - Under Construction!
  $mojo->helper(
    under_construction => sub {
      my $c = shift;
      return $c->tag('p', $c->loc('underConstruction', 'Under Construction!'));
    }
  );

  # Page title helper
  $mojo->helper(
    page_title => sub {
      my $c = shift;
      return $c->tag('h2' => (id => 'page-top') => $c->stash('title'))
    }
  );

  # Deprecated!
  # Alias for embedded_link_to with block syntax, hardcoded to 'doc' realm
  $mojo->helper(
    doc_opener => sub {
      my $c = shift;
      my $cb = pop;
      my $page = pop;
      my $scope = shift;
      my $title = $cb->($c);
      if ($page) {
        return $c->embedded_link_to('doc', $title, $scope ? ($scope, $page) : $page);
      };
      return $c->link_to($title, $c->url_for('doc_start'), class => 'embedded-link');
    }
  );

  # Navigation helper
  $mojo->helper(
    'navigation' => sub {
      my $c = shift;
      my $realm = shift;
      my $items = pop;
      my $scope = shift;

      # Take items from central list
      unless ($items) {
        $items = $navi->{$realm};

        # Realm has no entries
        return '' unless $items;
      }

      # Only a root list updates the realm; scoped plugin rendering must
      # not replace the stored navigation with its child items.
      else {
        $navi->{$realm} = $items unless $scope;
      };

      # Plugins can append list items to a realm or a nested scope.
      # ContentBlock is optional when this helper is used on its own.
      my $blocks = exists $c->app->renderer->helpers->{content_block};
      my $block = join '.', 'navigation', $realm, grep { length } split '/', ($scope // '');

      # Create unordered list
      my $html = '<ul class="nav nav-'.$realm;
      my $men_active = 0;
      my $item_str = '';

      # Embed all link tags
      foreach (@$items) {

        my ($active, $url) = 0;

        # There is a fragment!
        if (index($_->{id}, '#') == 0) {

          my $part_scope = scalar($scope);
          $part_scope =~ s!\/([^\/]+)$!!;
          my $page = $1;
          my $id = $_->{id};
          $id =~ s/^#//;

          $url = $c->url_with($realm, scope => $part_scope, page => $page);

          # Canonicalize (for empty scopes)
          $url->path->canonicalize;
          $url->fragment($id);
        }

        # There is no fragment
        else {

          # The item is active
          if ($c->stash('page') && $c->stash('page') eq $_->{id}) {
            $active = 1;
            $men_active = 1;
          };

          # Generate url with query parameter inheritance
          $url = $c->url_with($realm, scope => $scope, page => $_->{id});

          # Canonicalize (for empty scopes)
          $url->path->canonicalize;
          $url->fragment('page-top');
        };

        my @classes;
        push(@classes, $_->{'class'}) if $_->{'class'};
        push(@classes, 'active') if $active;

        # New list item
        $item_str .= '<li';
        if (@classes) {
          $item_str .= ' class="' . join(' ', @classes) . '"';
        };
        $item_str .= '>';

        # Translate title
        my $title = $c->loc('Nav_' . $_->{id}, $_->{title});

        # Generate link
        $item_str .= $c->link_to($title, $url);

        # Set sub entries, including plugin entries for otherwise empty scopes.
        my $subscope = $scope ? scalar($scope) . '/' . $_->{id} : $_->{id};
        if (ref($_->{items}) eq 'ARRAY' ||
            ($blocks && $c->content_block_ok("$block.$_->{id}"))) {
          $item_str .= "\n";
          $item_str .= $c->navigation($realm, $subscope, $_->{items} // []);
          $item_str .= "</li>\n";
        }
        else {
          $item_str .= "</li>\n";
        };
      };

      if ($blocks && $c->content_block_ok($block)) {
        my $extra = $c->content_block($block);
        $item_str .= $extra;
        # Active plugin links open a folded scope just like configured links.
        $men_active ||= Mojo::DOM->new($extra)->children('li.active')->size;
      };

      $html .= ' active' if $men_active;
      $html .= '">'."\n";
      $html .= $item_str;
      return $html . "</ul>\n";
    }
  );


  # Create helper for queries in the tutorial
  $mojo->helper(
    doc_query => sub {
      my ($c, $ql, $q, %param) = @_;

      # Query is not supported in the corpus
      if ($q =~ s/^\*\*\s*//) {
        # Escape query for html embedding
        $q = xml_escape $q;

        return b(
          '<pre class="query tutorial unsupported">' .
            "<code>$q</code>" .
            '<span title="' . $c->loc('notAvailInCorpus') . '">*</span>' .
            '</pre>');
      };

      # Escape query for html embedding
      $q = xml_escape $q;

      # Return tag
      b('<pre class="query tutorial" ' .
          qq!data-query="$q" data-query-cutoff="! .
          ($param{cutoff} ? 1 : 0) .
          '"' .
          qq! data-query-language="$ql">! .
          '<code>' . $q . '</code>' .
          '</pre>'
        );
    }
  );

  # Set a navigation list to a realm
  $mojo->helper(
    'navi.set' => sub {
      my $c = shift;
      my $realm = shift;
      my $list = shift;

      $navi->{$realm} = $list;
    }
  );

  # Add an item to the realm
  $mojo->helper(
    'navi.add' => sub {
      my $c = shift;
      my $realm = shift;
      my $navi_realm = ($navi->{$realm} //= []);
      my $title = shift;
      my $id = shift;

      push @$navi_realm, {
        title => $title,
        id => $id
      }
    }
  );

  # Check for existence
  $mojo->helper(
    'navi.exists' => sub {
      my $c = shift;
      my $realm = shift;
      unless (exists $navi->{$realm}) {
        return 0 ;
      };
      return 0 unless ref $navi->{$realm} && @{$navi->{$realm}} > 0;
      return 1;
    }
  );

  # List navi entries on top level
  $mojo->helper(
    'navi.list' => sub {
      my $c = shift;
      my $realm = shift;
      my @list = ();

      # Iterate over items
      foreach (@{$navi->{$realm} // []}) {
        # Fragments are not allowed on the top level - so ignore this!

        # Generate url with query parameter inheritance
        my $url = $c->url_with($realm, page => $_->{id});

        # Canonicalize (for empty scopes)
        $url->path->canonicalize;
        $url->fragment('page-top');

        push @list, {
          url => $url,
          title => $c->loc('Nav_' . $_->{id}, $_->{title})
        };
      };
      return @list;
    }
  );
}

1;



__END__

=pod

=encoding utf8

=head1 NAME

Kalamar::Plugin::KalamarHelpers


=head1 DESCRIPTION

L<Kalamar::Plugin::KalamarHelpers> makes Kalamar specific
helpers for Mojolicious available.


=head1 HELPERS

=head2 embedded_link_to

  %# In templates
  %= embedded_link_to 'doc','Kalamar', 'development', 'kalamar'

Create a link to the documentation with class C<embedded-link>.
Accepts a realm, a title, a scope, and a page.
On non-doc pages, JavaScript will open these links in the tutorial frame.
On embedded doc pages, links navigate within the iframe.
On standalone doc pages, links follow normal navigation.


=head2 ext_link_to

  %# In templates
  %= ext_link_to 'GitHub', "https://github.com/KorAP/Koral"

Creates a link to an external page, that will be opened in the top frame,
in case it's in an embedded frame.

=head2 doc_under_construction

  %# In templates
  %= doc_under_construction

Generates an C<Under Construction> notification.


=head2 doc_opener

Currently not used.


=head2 navigation

Returns an HTML representation of a navigation structure
based on active navigation items.


=head2 doc_query

  %# In templates
  %= doc_query poliqarp => 'Baum'

Creates an interactive query view for documentation purposes.


=head1 COPYRIGHT AND LICENSE

Copyright (C) 2015-2019, L<IDS Mannheim|http://www.ids-mannheim.de/>
Author: L<Nils Diewald|http://nils-diewald.de/>

Kalamar is developed as part of the L<KorAP|http://korap.ids-mannheim.de/>
Corpus Analysis Platform at the
L<Leibniz Institute for the German Language (IDS)|http://ids-mannheim.de/>,
member of the
L<Leibniz-Gemeinschaft|http://www.leibniz-gemeinschaft.de>
and supported by the L<KobRA|http://www.kobra.tu-dortmund.de> project,
funded by the
L<Federal Ministry of Education and Research (BMBF)|http://www.bmbf.de/en/>.

Kalamar is free software published under the
L<BSD-2 License|https://raw.githubusercontent.com/KorAP/Kalamar/master/LICENSE>.

=cut
