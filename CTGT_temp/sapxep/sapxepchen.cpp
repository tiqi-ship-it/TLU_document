#include <bits/stdc++.h>
using namespace std;

void sapxepchen(int a[], int n)
{
    for(int i = 1; i < n;i++)
    {
        int tmp = a[i];
        int j = i;
        while(j>0 && a[j-1] > tmp)
        {
            a[j] = a[j-1];
            j--;
        }
        a[j] = tmp;
    }
}

void in(int a[],int n)
{
    for (int i = 1; i < n;i++)
        cout << a[i] << " ";
    cout << endl;
}

int main()
{
    int a[] = {0,34, 8, 64, 51, 32, 21};

    in(a,6);

    sapxepchen(a,6);

    in(a,6);
    return 0;
}